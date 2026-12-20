# Database work

A running list for the notes database, submissions and moderation. Update it with every change.
The reasoning is in the [approved plan](plans/mvp-database.md).

**Last updated:** December 20, 2026

**Right now:** the database foundation is written and tested on this computer. No Supabase project exists, and the site still shows the notes kept in code.

**Next:** Phase 2, starting with validation and screening. None of that needs a Supabase project.

## Waiting on Jef

- [ ] **Existing notes:** who wrote each of the 7, and did anyone else who wrote one agree to it being public?
- [ ] **The note signed "Jef":** choose an author-context line in your own words, or leave it blank. The database has no signature field.
- [ ] **Supabase:** create a free project when we're ready to connect (end of Phase 2). Turn on two-factor sign-in for the Supabase, Vercel and GitHub accounts.

## Phase 1: Database foundation

- [x] Inspect the current app and propose a schema
- [x] Schema, access rules and functions in a versioned [migration](../supabase/migrations/20261220190000_notes.sql)
- [x] Tests that run the real migration in a local Postgres and try to get around the access rules
- [x] Server-only Supabase connection for public reads
- [x] `GET /api/notes/next` and `GET /api/topics`, published notes only, never cached
- [ ] Apply the migration to a real Supabase project and repeat the access checks there _(needs the project)_
- [ ] Load the existing notes as `pending` _(needs answers above; done in Phase 2)_

## Phase 2: Submission and moderation

- [ ] Validation shared by the form and the server, with every limit in one file
- [ ] Screening rules and tests, for the note and the author context
- [ ] `docs/moderation-policy.md`
- [ ] `POST /api/notes`: size limit, honeypot, rate limits, duplicates
- [ ] Form: acknowledgment that notes may be shown publicly, new confirmation, help when a note suggests a crisis
- [ ] Save "Something else" as `other` (the app calls it `anything` today)
- [ ] Moderator sign-in with a required second factor
- [ ] `/admin/moderation`: queue, actions with confirmation, pages
- [ ] Approve the existing notes in the dashboard
- [ ] Switch the site to the database, with a few of Jef's own notes in code for when it's unavailable
- [ ] Delete the AI-written notes from the source
- [ ] Remove the "this is a test" wording, only once notes really are sent

## Phase 3: Public safety

- [ ] "Report this note" and `POST /api/reports`
- [ ] Withdraw notes and resolve reports from the dashboard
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
| Dec 20, 2026 | Nothing is published automatically, however long it waits |

## Known limits and notes

- The tests use stand-ins for Supabase's roles and sign-in. They don't replace checking a real project.
- `published_categories()` was added after the plan, so the topic list can show only topics with notes.
- Vitest is on version 4, because version 5 needs newer Node typings than this project uses. Installing it hit a bug in npm 10, which `npm install --legacy-peer-deps` gets around. A normal `npm ci` works.
