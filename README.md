# Here With You

A note-leaving app to support others: words from people who've been where you are. Read an anonymous note from a stranger, or leave one for someone else.

Built with Next.js (App Router), TypeScript and plain CSS. It's a prototype: notes are kept in the browser (`localStorage`), so nobody else sees what you write. There is no database yet.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build    # production build
```

## Where things live

| What | Where |
| --- | --- |
| Pages and layout | `src/app/` |
| Styles | `src/app/styles.css` |
| Components | `src/components/` |
| Seed notes | `src/notes/seedNotes.ts` |
| Reading, saving and validating notes | `src/notes/noteStore.ts` |
| Topics | `src/topics/config.ts` |
| What's next | `FUTURE_WORK.md` |
| History of the first three iterations | `docs/iterations/` (file paths refer to the original repo) |

## License

[GPL-3.0](LICENSE)
