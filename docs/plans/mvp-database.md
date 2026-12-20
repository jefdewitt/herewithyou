# Plan: database, submissions and moderation

Status: **approved December 20, 2026.** Progress and open questions are in [`database-work.md`](../database-work.md).
The SQL and access rules are in [`supabase/migrations`](../../supabase/migrations/20261220190000_notes.sql).

## 1. How the app works today

- Next.js 16 App Router, React 19, TypeScript, plain CSS. No other runtime dependencies, no tests, no environment variables. Not deployed.
- Every page is static. `ReceiveNote` and `LeaveNoteForm` are client components that use `src/notes/noteStore.ts`.
- `noteStore.ts` reads seed notes from code and keeps written notes in the browser's `localStorage`. It was written to be swapped for a server.
- 7 human-written notes are shown. 6 AI-written ones are hidden, but their text is still in the source and the browser bundle.

## 2. Proposed architecture

| Path | Who runs it | Credential | Can do |
| --- | --- | --- | --- |
| Read a note | `GET /api/notes/next` | Publishable key | Read four fields of published notes |
| Leave a note | `POST /api/notes` | Secret key | Call `submit_note`, which only accepts `pending` or `held` |
| Report a note | `POST /api/reports` | Secret key | Call `submit_report` |
| Moderate | `/admin/moderation` and its Server Actions | The moderator's own session | Call `moderate_note`, `resolve_report` |

- The browser never talks to Supabase. Both keys stay on the server.
- The secret key has no direct access to the tables through the API, so a bug in our endpoints can't publish a note or read the queue. It can still manage Supabase accounts, so it remains highly sensitive.
- Public responses aren't cached, so a withdrawn note is gone from the next read. It stays visible in a tab that already has it open.

### Files

```
supabase/migrations/…_notes.sql        the schema
src/lib/supabase/{public,intake,admin}.ts   one client per credential, server-only
src/moderation/{rules,normalize,screen,types}.ts   screening, plus screen.test.ts
src/notes/limits.ts                    every configurable length and rate limit
src/notes/validateSubmission.ts        shared by the form and the endpoint
src/notes/noteStore.ts                 now calls the endpoints
src/app/api/notes/next/route.ts, api/topics/route.ts, api/notes/route.ts, api/reports/route.ts
src/app/admin/{login,mfa,moderation}/  proxy.ts refreshes the session for /admin only
src/app/help, privacy, guidelines      help is extended, not duplicated
src/components/ReportNote/
docs/moderation-policy.md, docs/operations.md
tests/database/                        access rules, run against the real migrations
```

Dependencies: `@supabase/supabase-js`, `@supabase/ssr`. For development only: `vitest` and `@electric-sql/pglite` (Postgres inside Node). Supabase's own local setup needs Docker, which the spec rules out.

### Submission

1. Reject bodies over 16 KB while reading, then validate.
2. Screen the note and author context. No flags or informational flags: `pending`. Review required or high risk: `held`.
3. If screening throws, store the note as `held` with a `screening_failed` flag.
4. If the honeypot is filled, store it as `held` and flagged as spam. Browser autofill can trip a honeypot, and a real person's note shouldn't vanish.
5. A duplicate gets the normal confirmation and isn't stored again.
6. If the database fails, nothing is stored, the writer is told, and their words stay in the form.
7. A possible crisis disclosure also shows supportive language and immediate-help resources.

## 3. Schema and access rules

The draft follows the spec's three tables. **Approved additions:**

1. **A fourth table, `private.rate_limits`.** Limits have to hold across serverless instances. It isn't reachable through the API.
2. **`note_reports.details`.** The spec allows a 500-character explanation but has no column for it.
3. **A unique index on normalized note text**, for duplicate detection. No extra column.
4. **Topic `other`** for notes written under "Something else".
5. **Undo goes through review.** A rejected or withdrawn note can return to `held`, never straight to `published`.
6. **Publishing a note flagged high risk needs a written reason.**

Moderators are accounts with `role: moderator` in Supabase's `app_metadata`, which users can't edit. Every read and action checks the live account and requires a second factor.

### Checked so far

The draft ran in an in-process Postgres with stand-ins for Supabase's roles and login functions. All 47 checks passed, covering visitors, the secret key, a signed-in non-moderator, a moderator without a second factor, atomic audit records, immediate withdrawal, duplicates, rate limits and retention. It has not run on a real Supabase project.

## 4. Environment variables

| Name | Secret | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | No | Project address |
| `SUPABASE_PUBLISHABLE_KEY` | No | Public reads and moderator sign-in |
| `SUPABASE_SECRET_KEY` | **Yes** | Submissions and reports |
| `RATE_LIMIT_SECRET` | **Yes** | Scrambles IP addresses before they're used for limits |

None use the `NEXT_PUBLIC_` prefix. These are Supabase's newer keys; the older `anon` and `service_role` keys are being retired.

## 5. Free-tier limits

Checked against provider documentation in December 2026. Confirm again before launch.

- **Supabase pauses free projects after a week without activity.** See decision 2 in section 9.
- **Supabase free has no automatic backups**, a 500 MB database, two active projects, and about a day of logs. Space isn't a concern. Backups would be a manual export.
- **Vercel Hobby is for personal, non-commercial use.** Ads, sponsorship or payments would need a paid plan. Its position on donations is unclear, so ask before adding a donate link.
- **Vercel Hobby pauses a project that goes over its limits.**
- Vercel Hobby includes one firewall rate-limit rule, which can sit in front of ours.

## 6. Security assumptions

- Screening sorts the queue. It will miss subtle harm. A person reading every note is the protection.
- IP addresses are stored only as a keyed hash that changes daily, and deleted after 48 hours or when the next submission arrives after that. Hosting providers keep their own logs.
- Limits are shared by everyone on one network, such as a treatment center or meeting. Proposed start: 10 notes an hour and 20 a day per network, 200 a day for the whole site, 10 reports an hour.
- Phone numbers are rejected, so a note can say "call 988" but not give a full helpline number.
- The Supabase, Vercel and GitHub accounts can each bypass these protections. All need two-factor sign-in.

## 7. Proposed retention

| Data | Kept |
| --- | --- |
| Published notes | Until withdrawn |
| Rejected and withdrawn notes | 90 days after the decision |
| Resolved reports | 90 days |
| Moderation records | 1 year, without the note once that's deleted |
| Rate-limit hashes | 48 hours |

Clean-up runs when a moderator opens the dashboard, so it needs no scheduled job and also depends on the dashboard being opened.

## 8. Order of work

1. **Database:** migration, access-rule tests, reading endpoint. The site keeps using the notes in code.
2. **Submission and moderation:** endpoint, screening, sign-in, dashboard. Existing notes are loaded as `pending` and approved in the dashboard, so they have audit records too. The site then switches to the database, and the AI-written notes are deleted from the source.
3. **Public safety:** reports, withdrawal, resources, privacy notice, guidelines.
4. **Deployment:** setup and operating guides, limits re-checked, launch review.

Notes saved in testers' browsers are not uploaded. They were told those notes aren't sent to anyone.

## 9. Decisions

1. ~~Approve the six schema changes in section 3.~~ Approved.
2. **What visitors see if the database is paused or down.** Approved with the plan: a few of the founder's own notes, kept in code. Withdrawing one of those would also mean removing it from the code.
3. **The 7 existing notes.** Who wrote each one, and did anyone else who wrote one agree to it being public? The schema has no signature field, so the one signed "Jef" needs an author-context line or nothing.
