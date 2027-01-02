# Database work

A running list for the notes database, submissions and moderation. Update it with every change.
The reasoning is in the [approved plan](plans/mvp-database.md).

**Last updated:** December 31, 2026

**Right now:** the site is live read-only. The form, reading page, pocket and reports are connected to the database and tested against a stand-in for Supabase. They switch on when the four keys are added in Vercel. Until then the site shows the notes in code and "coming soon" for leaving a note.

**Next:** Jef creates the Supabase project ([setup steps](setup-database.md)), then we test against it before adding the keys in Vercel.

## Waiting on Jef

- [x] **Existing notes:** Jef approved all 7, and none were drafted by AI.
- [ ] **Read the [moderation policy](moderation-policy.md)** and change anything that doesn't sound right.
- [ ] **Approve the wording** of [How notes are handled](../src/app/privacy/page.tsx) (privacy notice and guidelines), the checkbox on the form and the crisis message.
- [ ] **Supabase:** steps 1–6 of [setting up the database](setup-database.md). Step 7, the Vercel keys, comes after we've tested against the project.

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
- [x] Connect the form to the endpoint: acknowledgment that notes may be shown publicly, new confirmation, help when a note suggests a crisis
- [x] Save "Something else" as `other`
- [x] Moderator sign-in with a required second factor
- [x] `/admin/moderation`: queue, actions with confirmation, pages
- [ ] Approve the existing notes in the dashboard
- [x] Switch the site to the database, with Jef's 7 notes in code for when it's unavailable or has nothing published
- [ ] Delete the AI-written notes from the source _(hidden already; deleting them renumbers the notes in code, which would break pockets that hold them, so it waits until readers use database notes)_
- [x] Remove the "this is a test" wording. The form only appears once the keys are set, so notes really are sent

## Phase 3: Public safety

- [x] "Report this note" and `POST /api/reports`, for database notes only
- [x] Withdraw notes and resolve reports from the dashboard
- [ ] Extend the help page: recovery communities, emergency care, international visitors. Check every resource against its official source
- [x] Privacy notice and submission guidelines, at `/privacy` _(wording waiting on Jef)_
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
| Dec 31, 2026 | Jef reads every note. Limits: 2 notes a day per network, 50 a day across the site |
| Dec 31, 2026 | "This helped me" saves to a private pocket in the browser. No counts, nothing sent |

## Known limits and notes

- The tests use stand-ins for Supabase's roles and sign-in. They don't replace checking a real project, especially signing in and setting up the second factor.
- Screening only understands English, and misses subtle harm. It sorts the queue and nothing more.
- The existing notes are loaded directly, so they skip screening and have no flags. Read each one before approving it.
- Anyone with the moderator's password could set up the second factor before they do. Set it up as soon as the account exists.
- Opening the dashboard also deletes expired records.
- The admin pages answer 404 until `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are set. The form appears only when all four keys are set.
- Reading asks the database first. If it fails or has nothing published, the rest of the visit uses the notes in code.
- Pockets store note ids only. Database notes are looked up each time, so a withdrawn note leaves every pocket at once. If the database can't be reached, the pocket leaves its database notes out rather than risk showing a withdrawn one.
- Notes in code can't be reported: they're Jef's. Reports are for database notes.
- The session cookie is secure-only on https. It's left off over plain http, because Safari drops secure cookies on http://localhost.
- `published_categories()` was added after the plan, so the topic list can show only topics with notes.
- Vitest is on version 4, because version 5 needs newer Node typings than this project uses. Installing it hit a bug in npm 10, which `npm install --legacy-peer-deps` gets around. A normal `npm ci` works.
