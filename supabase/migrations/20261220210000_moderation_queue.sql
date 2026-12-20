-- What the moderation dashboard reads. Both functions run with the caller's own permissions, so
-- anyone who isn't a moderator gets nothing back.

create function public.moderation_counts()
returns table (pending bigint, held bigint, reports bigint)
language sql stable security invoker set search_path = '' as $$
  select
    (select count(*) from public.notes where status = 'pending'),
    (select count(*) from public.notes where status = 'held'),
    (select count(*) from public.note_reports where resolved_at is null);
$$;

-- Views: 'queue' (waiting for a decision), 'reports', 'published' and 'closed'.
create function public.moderation_notes(p_view text, p_limit integer, p_offset integer)
returns table (
  id uuid, body text, author_context text, category text, status text, created_at timestamptz,
  reviewed_at timestamptz, screening_flags jsonb, moderation_reason text, reports jsonb, total bigint
)
language sql stable security invoker set search_path = '' as $$
  select
    n.id, n.body, n.author_context, n.category, n.status, n.created_at,
    n.reviewed_at, n.screening_flags, n.moderation_reason,
    coalesce(r.reports, '[]'::jsonb), count(*) over ()
  from public.notes n
  left join lateral (
    select
      min(nr.created_at) as oldest,
      jsonb_agg(
        jsonb_build_object(
          'id', nr.id, 'reason', nr.reason, 'details', nr.details, 'createdAt', nr.created_at
        ) order by nr.created_at
      ) as reports
    from public.note_reports nr
    where nr.note_id = n.id and nr.resolved_at is null
  ) r on true
  where case p_view
    when 'queue' then n.status in ('pending', 'held')
    when 'reports' then r.reports is not null
    when 'published' then n.status = 'published'
    when 'closed' then n.status in ('rejected', 'withdrawn')
    else false
  end
  order by
    -- The queue: high risk, then anything else flagged, then oldest first.
    (p_view = 'queue' and n.screening_flags @> '[{"severity": "high_risk"}]') desc,
    (p_view = 'queue' and n.status = 'held') desc,
    case when p_view = 'queue' then n.created_at when p_view = 'reports' then r.oldest end,
    n.reviewed_at desc,
    n.id
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0);
$$;

revoke execute on function public.moderation_counts() from public, anon, authenticated, service_role;
revoke execute on function public.moderation_notes(text, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.moderation_counts() to authenticated;
grant execute on function public.moderation_notes(text, integer, integer) to authenticated;
