# Database work

A running list for the notes database, submissions and moderation. Update it with every change.
The reasoning is in the [approved plan](plans/mvp-database.md).

**Last updated:** December 20, 2026

**Right now:** notes can be sent in, screened, reviewed and published, all tested on this computer against a stand-in for Supabase. No Supabase project exists. The site's own pages don't use any of it yet: the form still saves to the browser, and readers still see the notes kept in code.

**Next:** create the Supabase project, then connect the form and the reading page.

## Waiting on Jef

- [ ] **Existing notes:** Jef approved all 7 for publication, and wrote or proofread each one. Still open: were any of the proofread ones drafted by AI? The site tells readers a stranger wrote these from experience.
- [ ] **Read the [moderation policy](moderation-policy.md)** and change anything that doesn't sound right.
- [ ] **Supabase:** create a free project. We're ready for it now. Turn on two-factor sign-in for the Supabase, Vercel and GitHub accounts.

## Phase 1: Database foundation

- [x] Inspect the current app and propose a schema
- [x] Schema, access rules and functions in a versioned [migration](../supabase/migrations/20261220190000_notes.sql)
- [x] Tests that run the real migration in a local Postgres and try to get around the access rules
- [x] Server-only Supabase connection for public reads
- [x] `GET /api/notes/next` and `GET /api/topics`, published notes only, never cached
- [ ] Apply the migration to a real Supabase project and repeat the access checks there _(needs the project)_
- [ ] Run [`initial-notes.sql`](../supabase/initial-notes.sql), which adds the 7 existing notes as `pending` _(written and tested; needs the project)_

## Phase 2: Submission and moderation

- [x] Validation shared by the form and the server, with every limit in one file
- [x] Screening rules and tests, for the note and the author context
- [x] `docs/moderation-policy.md`
- [x] `POST /api/notes`: size limit, honeypot, rate limits, duplicates
- [ ] Connect the form to the endpoint: acknowledgment that notes may be shown publicly, new confirmation, help when a note suggests a crisis
- [x] Save "Something else" as `other`
- [x] Moderator sign-in with a required second factor
- [x] `/admin/moderation`: queue, actions with confirmation, pages
- [ ] Approve the existing notes in the dashboard
- [ ] Switch the site to the database, with a few of Jef's own notes in code for when it's unavailable
- [ ] Delete the AI-written notes from the source
- [ ] Remove the "this is a test" wording, only once notes really are sent

## Phase 3: Public safety

- [ ] "Report this note" and `POST /api/reports`
- [x] Withdraw notes and resolve reports from the dashboard
- [ ] Extend the help page: recovery communities, emergency care, international visitors. Check every resource against its official source
- [ ] Privacy notice and submission guidelines
- [ ] Finish the security and moderation tests from the spec

## Phase 4: Deployment

- [ ] `docs/operations.md`: setup, moderator accounts, backups, what to do when Supabase pauses
- [ ] Confirm free-tier limits and eligibility again
- [ ] Launch-readiness review

## Decisions

| Date | Decision |
| --- | --- |
| Dec 20, 2026 | Supabase instead of the Neon database in earlier plans |
| Dec 20, 2026 | Schema additions: rate-limit table, report details, duplicate detection, `other` topic, undo returns a note to review, reason required to publish a high-risk note |
| Dec 20, 2026 | If the database is unavailable, show a few of Jef's own notes |
| Dec 20, 2026 | Jef's signed note stays exactly as it is. "— Jef" moves to its author-context line |
| Dec 20, 2026 | A filled-in honeypot holds the note instead of dropping it, since autofill can trip it |
| Dec 20, 2026 | Nothing is published automatically, however long it waits |
| Dec 30, 2026 | Launch read-only first. Leaving notes shows "coming soon" and the database waits for a later release |

## Known limits and notes

- The tests use stand-ins for Supabase's roles and sign-in. They don't replace checking a real project, especially signing in and setting up the second factor.
- Screening only understands English, and misses subtle harm. It sorts the queue and nothing more.
- The existing notes are loaded directly, so they skip screening and have no flags. Read each one before approving it.
- Anyone with the moderator's password could set up the second factor before they do. Set it up as soon as the account exists.
- Opening the dashboard also deletes expired records.
- The admin pages answer 404 until `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are set.
- The session cookie is secure-only on https. It's left off over plain http, because Safari drops secure cookies on http://localhost.
- To open leaving notes again, put `LeaveNoteForm` back on `src/app/leave/page.tsx` and connect it to `POST /api/notes`.
- `published_categories()` was added after the plan, so the topic list can show only topics with notes.
- Vitest is on version 4, because version 5 needs newer Node typings than this project uses. Installing it hit a bug in npm 10, which `npm install --legacy-peer-deps` gets around. A normal `npm ci` works.
