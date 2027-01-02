# Adding notes of your own

Every note lives in two places:

- **The database** is what visitors normally see.
- **The code** ([src/notes/seedNotes.ts](../src/notes/seedNotes.ts)) is the backup, shown only
  when the database can't be reached or has nothing approved.

Add each new note to both. A note that's only in the code appears only during an outage, and a
note that's only in the database disappears during one.

## 1. Add it to the database

Use whichever way suits the number of notes.

### One or two notes: the form

1. Leave the note at <https://herewithyou.jefdewitt.com/leave>.
2. Approve it at <https://herewithyou.jefdewitt.com/admin/moderation>.

It goes through the same screening as everyone else's notes. The form takes 2 notes a day from
one connection.

### Several notes: the SQL Editor

1. In Supabase, open **SQL Editor** → **New query**.
2. Paste this, fill it in and click **Run**:

   ```sql
   insert into public.notes (category, author_context, body) values
     ('sobriety', null, 'First note text here.'),
     ('grief', '— Jef', 'Second note text here.')
   on conflict do nothing;
   ```

3. Approve the new notes in the dashboard. They arrive waiting for review, like any other note.

- **Topics:** `sobriety`, `starting_over`, `loneliness`, `grief`, `heartbreak`, `overwhelmed` or
  `other`.
- **Sign-off:** the middle value, for example `'— Jef'`, or `null` for none. Up to 120 characters.
- **Length:** 30 to 2,000 characters.
- **Apostrophes:** write each one twice, as in `don''t`.
- **Blank lines:** fine inside the quotes.
- **Duplicates:** if you run it twice, the second copy is skipped. So is a copy that differs only
  in spacing, capitals or punctuation.

## 2. Add it to the code

Add an entry at the **end** of the list in [src/notes/seedNotes.ts](../src/notes/seedNotes.ts):

```ts
{
  topic: 'sobriety',
  body: `Your note, word for word.`,
  authorContext: `— Jef`, // optional
},
```

- **Keep it at the end.** These notes are numbered by their position, so adding one in the middle
  renumbers the rest and mixes up notes people saved to their pocket.
- **Word for word.** Use the same text as the database copy, so the site reads the same during an
  outage.
- **Written by a person.** Mark anything written or mostly written by AI with
  `isSynthetic: true`, which keeps it off the site.

Then commit and push. Vercel deploys it in a minute or two.

## Or ask Claude

Send Claude the notes with their topics. Claude adds them to the code and writes the SQL for you
to paste into Supabase.
