# Iteration 1 Implementation Summary

## Overview

The first working prototype of Here With You: a quiet place to read an anonymous note from a stranger, or leave one for someone else.

**Hypothesis being tested**: Does reading a short, honest note from a stranger make someone feel a little less alone?

Everything runs in the browser. There is no server, database, or account. Notes written here are saved only in the writer's own browser.

## Routes

All routes live in a separate `(herewithyou)` route group with their own layout, so they don't use the template's `(frontend)` site.

| Route      | File                                     | Purpose                                                        |
| ---------- | ---------------------------------------- | -------------------------------------------------------------- |
| `/`        | `src/app/(herewithyou)/page.tsx`         | Home: heading, short intro, two choices (receive / leave)      |
| `/receive` | `src/app/(herewithyou)/receive/page.tsx` | Shows one note, with "Read another note"                       |
| `/leave`   | `src/app/(herewithyou)/leave/page.tsx`   | Form to write a note, then a thank-you screen                  |
| `/help`    | `src/app/(herewithyou)/help/page.tsx`    | Crisis help: emergency numbers, 988, Samaritans, findahelpline |

The template's old `(frontend)/page.tsx` homepage was removed so `/` resolves to the prototype.

## Layout & design

**File**: `src/app/(herewithyou)/layout.tsx`

- Own `<html>`/`<body>`, separate from the template site
- Newsreader serif font (`next/font/google`), warm paper theme color (`#f3ece0`)
- "Skip to content" link and a `<main id="main">` landmark
- Footer link on every page: "Need immediate help?" → `/help`

**File**: `src/app/(herewithyou)/styles.css`

- All styles are prefixed `hwy-` and use `--hwy-*` CSS variables
- Paper-style letter card, quiet and primary buttons, form styles, visually-hidden helper

## Components

All in `src/herewithyou/components/`.

- **`Wordmark`** — "here with you" logo text. Links home except on the home page.
- **`Letter`** — Renders a note as a paper card. Blank lines in the body become paragraphs.
- **`ReceiveNote`** — Loads a note on mount. "Read another note" swaps in a new one and moves focus to it so screen reader users hear the new note. Shows a blank placeholder card before the first note loads.
- **`LeaveNoteForm`** — Textarea with prompt ("Write what you might have needed to hear…"), live character count, inline errors. On submit, shows "Your note is waiting for someone who might need it." and moves focus to that heading.

## Notes data

All in `src/herewithyou/notes/`.

- **`types.ts`** — `Note` has `id`, `body`, `createdAt`, and `source` (`seed` or `local`).
- **`seedNotes.ts`** — 21 seed notes that ship with the prototype.
- **`noteStore.ts`** — The only place the UI reads or writes notes, so it can later be swapped for Payload without UI changes.
  - `getNextNote()` picks a random note from seeds + local notes, skipping recently shown ones (window is half the notes, max 10; history of the last 20 kept in `localStorage`)
  - `addNote({ body })` validates and saves to `localStorage`. The writer's own note is marked as recently shown so they don't get it back right away.
  - `validateNoteBody()` requires 20–1200 characters and no links
  - If `localStorage` isn't available (private mode, quota), it falls back to seed notes only

## Other changes

- `next.config.ts` — `devIndicators: false` so the Next.js dev badge doesn't cover the footer
- `AGENTS.md` / `CLAUDE.md` — Next.js agent rules added to the template folder

## Accessibility

- Skip link, landmark, one `h1` per page (visually hidden on `/receive`)
- Form errors use `role="alert"`, `aria-invalid`, and `aria-describedby` (prompt, count, error)
- Focus moves to the new note and to the confirmation heading
- External help link announces "(opens in a new tab)"

## Known limitations

- Notes are never shared between people. A note you write is only seen in your own browser.
- No moderation. `noteStore.ts` has a `TODO(before launch)` requiring server-side screening and human review.
- No tests for the prototype code yet.
- Seed notes were drafted by an LLM and need replacing with human-written ones.

## What came next

- **Iteration 2** — topics, optional signature, topic-filtered rotation
- **Iteration 3** — random note on the home page
