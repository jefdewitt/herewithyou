# Here With You

A note-leaving app to support others: words from people who've been where you are. Read an anonymous note from a stranger, or leave one for someone else.

Built with Next.js (App Router), TypeScript and plain CSS. It's a prototype: notes are kept in the browser (`localStorage`), so nobody else sees what you write. A database is being built but isn't connected; see [`docs/database-work.md`](docs/database-work.md).

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm test         # includes the database access rules
npm run build    # production build
```

## Where things live

| What | Where |
| --- | --- |
| Pages and layout | `src/app/` |
| Styles | `src/app/styles.css` |
| Components | `src/components/` |
| Seed notes | `src/notes/seedNotes.ts` |
| Reading notes (database, then notes in code) | `src/notes/readNotes.ts` |
| Validating notes | `src/notes/validateSubmission.ts` |
| The reader's pocket | `src/notes/pocket.ts` |
| Topics | `src/topics/config.ts` |
| Moderation dashboard | `src/app/admin/`, `src/admin/` |
| Screening rules | `src/moderation/rules.ts` |
| Moderation policy | `docs/moderation-policy.md` |
| Limits on length and rate | `src/notes/limits.ts` |
| Database schema and access rules | `supabase/migrations/` |
| Database progress | `docs/database-work.md` |
| Setting up the database | `docs/setup-database.md` |
| Adding notes of your own | `docs/adding-notes.md` |
| What's next | `FUTURE_WORK.md` |
| History of the first three iterations | `docs/iterations/` (file paths refer to the original repo) |

## License

[GPL-3.0](LICENSE)
