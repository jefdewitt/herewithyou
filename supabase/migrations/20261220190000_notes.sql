-- Notes, moderation, reports and rate limits.
-- The plan and the reasons behind it are in docs/plans/mvp-database.md.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Tables ---------------------------------------------------------------

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 30 and 2000),
  author_context text check (char_length(author_context) between 1 and 120),
  category text not null check (category in
    ('sobriety', 'starting_over', 'loneliness', 'grief', 'heartbreak', 'overwhelmed', 'other')),
  status text not null default 'pending' check (status in
    ('pending', 'held', 'published', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  published_at timestamptz,
  screening_flags jsonb not null default '[]' check (jsonb_typeof(screening_flags) = 'array'),
  moderation_reason text check (char_length(moderation_reason) <= 1000),
  -- A note can't be published without having been reviewed.
  check (status <> 'published' or (reviewed_at is not null and published_at is not null))
);

create index notes_status_created_at on public.notes (status, created_at);
-- Duplicate detection: ignores case, spacing and punctuation.
create unique index notes_unique_body on public.notes
  (md5(regexp_replace(lower(body), '[[:space:][:punct:]]+', '', 'g')));

create table public.moderation_events (
  id uuid primary key default gen_random_uuid(),
  -- Kept without its note when a rejected note is deleted.
  note_id uuid references public.notes (id) on delete set null,
  action text not null check (action in
    ('publish', 'hold', 'reject', 'withdraw', 'resolve_report')),
  reason text check (char_length(reason) <= 1000),
  reviewer_id uuid not null,
  created_at timestamptz not null default now()
);

create table public.note_reports (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  reason text not null check (reason in
    ('harmful_advice', 'abusive', 'personal_information', 'spam', 'other')),
  details text check (char_length(details) <= 500),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index note_reports_unresolved on public.note_reports (created_at) where resolved_at is null;

create table private.rate_limits (
  action text not null,
  client_hash text not null,
  window_start timestamptz not null,
  attempts integer not null default 1,
  primary key (action, client_hash, window_start)
);

-- Permissions ----------------------------------------------------------

alter table public.notes enable row level security;
alter table public.moderation_events enable row level security;
alter table public.note_reports enable row level security;
alter table private.rate_limits enable row level security;

-- Supabase grants broad access by default. Start from nothing.
revoke all on public.notes, public.moderation_events, public.note_reports
  from anon, authenticated, service_role;
revoke all on private.rate_limits from anon, authenticated, service_role;

grant select (id, body, author_context, category) on public.notes to anon;
grant select on public.notes, public.moderation_events, public.note_reports to authenticated;

-- Signed in with a second factor, and marked as a moderator by hand. Checked against the
-- live account, so removing the role takes effect at once.
create function private.is_moderator() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal' = 'aal2', false) and exists (
    select 1 from auth.users
    where id = auth.uid() and raw_app_meta_data ->> 'role' = 'moderator'
  );
$$;

create policy "Anyone can read published notes" on public.notes
  for select to anon using (status = 'published');
create policy "Moderators can read every note" on public.notes
  for select to authenticated using ((select private.is_moderator()));
create policy "Moderators can read events" on public.moderation_events
  for select to authenticated using ((select private.is_moderator()));
create policy "Moderators can read reports" on public.note_reports
  for select to authenticated using ((select private.is_moderator()));
-- There are no insert, update or delete policies. Every write goes through a function below.

-- Reading --------------------------------------------------------------

-- Runs with the visitor's own permissions, so it can't return an unpublished note.
create function public.random_published_note(p_category text default null, p_exclude uuid[] default '{}')
returns table (id uuid, body text, author_context text, category text)
language sql volatile security invoker set search_path = '' as $$
  select n.id, n.body, n.author_context, n.category
  from public.notes n
  where (p_category is null or n.category = p_category) and n.id <> all (p_exclude)
  order by random() limit 1;
$$;

-- Topics with at least one note to read. Also limited by the visitor's own permissions.
create function public.published_categories() returns table (category text)
language sql stable security invoker set search_path = '' as $$
  select distinct n.category from public.notes n;
$$;

-- Writing (server only) ------------------------------------------------

create function private.within_limit(p_action text, p_client_hash text, p_window text, p_max integer)
returns boolean language plpgsql set search_path = '' as $$
declare v_attempts integer;
begin
  insert into private.rate_limits as r (action, client_hash, window_start)
  values (p_action || ':' || p_window, p_client_hash, date_trunc(p_window, now()))
  on conflict (action, client_hash, window_start) do update set attempts = r.attempts + 1
  returning attempts into v_attempts;
  return v_attempts <= p_max;
end $$;

create function public.submit_note(
  p_body text, p_author_context text, p_category text, p_status text, p_flags jsonb,
  p_client_hash text, p_hourly_limit integer, p_daily_limit integer, p_site_daily_limit integer
) returns text language plpgsql security definer set search_path = '' as $$
begin
  if p_status is null or p_status not in ('pending', 'held') then
    raise exception 'New notes must be pending or held';
  end if;
  delete from private.rate_limits where window_start < now() - interval '48 hours';
  if not private.within_limit('note', p_client_hash, 'hour', p_hourly_limit)
    or not private.within_limit('note', p_client_hash, 'day', p_daily_limit)
    or not private.within_limit('note', 'site', 'day', p_site_daily_limit) then
    return 'rate_limited';
  end if;
  insert into public.notes (body, author_context, category, status, screening_flags)
  values (p_body, p_author_context, p_category, p_status, p_flags)
  on conflict do nothing;
  return case when found then 'stored' else 'duplicate' end;
end $$;

create function public.submit_report(
  p_note_id uuid, p_reason text, p_details text, p_client_hash text,
  p_hourly_limit integer, p_site_daily_limit integer
) returns text language plpgsql security definer set search_path = '' as $$
begin
  delete from private.rate_limits where window_start < now() - interval '48 hours';
  if not private.within_limit('report', p_client_hash, 'hour', p_hourly_limit)
    or not private.within_limit('report', 'site', 'day', p_site_daily_limit) then
    return 'rate_limited';
  end if;
  insert into public.note_reports (note_id, reason, details)
  select id, p_reason, p_details from public.notes where id = p_note_id and status = 'published';
  return case when found then 'stored' else 'not_found' end;
end $$;

-- Moderating -----------------------------------------------------------

-- The status change and its audit record succeed or fail together.
create function public.moderate_note(p_note_id uuid, p_action text, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_note public.notes;
  v_reason text := nullif(btrim(p_reason), '');
begin
  if not private.is_moderator() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  select * into v_note from public.notes where id = p_note_id for update;
  if not found then raise exception 'Note not found'; end if;

  if not coalesce(case p_action
    when 'publish' then v_note.status in ('pending', 'held')
    when 'reject' then v_note.status in ('pending', 'held')
    when 'withdraw' then v_note.status = 'published'
    -- Also the way to undo a rejection or withdrawal: back to review, never straight to public.
    when 'hold' then v_note.status in ('pending', 'rejected', 'withdrawn')
  end, false) then
    raise exception 'Cannot % a note that is %', p_action, v_note.status;
  end if;
  if p_action = 'publish' and v_reason is null
    and v_note.screening_flags @> '[{"severity": "high_risk"}]' then
    raise exception 'Publishing a high-risk note needs a reason';
  end if;

  update public.notes set
    status = case p_action when 'publish' then 'published' when 'hold' then 'held'
      when 'reject' then 'rejected' when 'withdraw' then 'withdrawn' end,
    reviewed_at = now(),
    published_at = case when p_action = 'publish' then now() else published_at end,
    moderation_reason = v_reason
  where id = p_note_id;
  insert into public.moderation_events (note_id, action, reason, reviewer_id)
  values (p_note_id, p_action, v_reason, auth.uid());
end $$;

create function public.resolve_report(p_report_id uuid, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_note_id uuid;
begin
  if not private.is_moderator() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.note_reports set resolved_at = now()
  where id = p_report_id and resolved_at is null returning note_id into v_note_id;
  if not found then raise exception 'Report not found or already resolved'; end if;
  insert into public.moderation_events (note_id, action, reason, reviewer_id)
  values (v_note_id, 'resolve_report', nullif(btrim(p_reason), ''), auth.uid());
end $$;

-- Called when a moderator opens the dashboard, so no scheduled job is needed.
create function public.delete_expired_records() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_moderator() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  delete from public.notes
  where status in ('rejected', 'withdrawn') and reviewed_at < now() - interval '90 days';
  delete from public.note_reports where resolved_at < now() - interval '90 days';
  delete from public.moderation_events where created_at < now() - interval '1 year';
  delete from private.rate_limits where window_start < now() - interval '48 hours';
end $$;

-- Functions are callable by everyone unless that's taken away.
revoke execute on all functions in schema public, private
  from public, anon, authenticated, service_role;
grant execute on function private.is_moderator() to authenticated;
grant execute on function public.random_published_note(text, uuid[]) to anon;
grant execute on function public.published_categories() to anon;
grant execute on function public.submit_note(text, text, text, text, jsonb, text, integer, integer, integer) to service_role;
grant execute on function public.submit_report(uuid, text, text, text, integer, integer) to service_role;
grant execute on function public.moderate_note(uuid, text, text) to authenticated;
grant execute on function public.resolve_report(uuid, text) to authenticated;
grant execute on function public.delete_expired_records() to authenticated;
