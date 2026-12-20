# Here With You — Future Work

Where we are, what's next, and the bigger milestones we're working toward. Update this as things ship or change.

## Where things stand

Three prototype iterations are done (`prototype-v3`):

1. **Receive & leave** — read a note, write a note, crisis help page. Notes live in `localStorage`.
2. **Topics** — topics plus "Surprise me", optional line about the writer's experience, topic-filtered rotation.
3. **Homepage note** — a sobriety note greets you on arrival, and you keep reading on the same page.

Everything is still browser-only. A note you write is only ever seen by you.

---

## Positioning

> Words from people who've been where you are.

- No grand claims.
- No promise of healing.
- No requirement that someone be in crisis.

Similar projects exist (e.g. [Reasons to Stay](https://reasonstostay.org/), which is framed around suicide prevention). We don't need to be better than them to be useful. Our working hypothesis is that notes about a specific lived experience feel more meaningful than general encouragement. We'll learn about that from real use, not from building matching features.

---

## POC 4 — next steps

Roughly in priority order. POC 4 is about the notes and putting them in front of people: no new features, matching systems, topic hierarchies, or research milestones.

### 1. A human writes the seed notes

The original seed notes were drafted by an LLM and it showed: tidy arcs, punchy closing lines, and a sameness of voice. The whole idea depends on notes feeling like they came from a real person, so this matters more than any feature. Rewriting is in progress.

- [ ] Write new notes by hand (or collect them from friends and family, with permission)
- [ ] Authenticity comes first. Each note should read like one person writing to another, not like it was built to be specific. Specific details tend to come through on their own when someone writes about what actually happened to them.
- [ ] Mark any note written or mostly written by an AI with `isSynthetic: true`, so we always know which notes came from a person. Marked notes are hidden from the site, and so are topics with no other notes (Starting over, Feeling alone and Feeling overwhelmed for now)
- [ ] Aim for at least 5 per topic, so rotation doesn't repeat right away
- [ ] Vary length, tone, punctuation, and polish on purpose: some short, some rambling, some lowercase
- [ ] Add a line about the writer's experience to some notes, but not all
- [ ] Replace the entries in `seedNoteContent` in [`seedNotes.ts`](src/notes/seedNotes.ts) (each entry is one note: `topic`, `body`, optional `authorContext`, always in the writer's own words)
- [x] Remove the 13 unused seed notes that weren't assigned to a topic

### 2. Fix small gaps from iterations 2–3

- [x] **Show signatures.** `Letter` now shows the signature under the note.
- [x] **Topics with one note.** "Another kind word" says so and carries on with the other topics. Topics without notes are hidden.
- [x] **Homepage flash.** `ReceiveNote` holds the note's place with a blank sheet until it loads.
- [ ] **Topic list has no "back" option.** After you pick a topic in `/leave`, you can't change it without reloading.
- [ ] **Topic types are loose.** `Note.topic` is `string`; it should be `TopicSlug`.
- [x] **`ITERATION_1_CHANGES.md` has the wrong content.** Rewritten from the POC 1 commit.

### 3. Put it in front of people

The prototype exists to explore a working hypothesis: *does encouragement from someone who's been through the same thing feel more meaningful?* We haven't asked anyone yet. Keep this informal and exploratory. We're looking for a sense of direction, not proof.

- [ ] Deploy a preview build (Vercel)
- [ ] Watch 5–8 people use it, without coaching them
- [ ] Things to notice: Do they pick a topic or choose "Anything"? Do they read more than one note? Does anyone write one? Which notes land, and is it the specific details or the warmth? What do they say when they finish?
- [ ] Write down what we learn before planning the next iteration, and let it guide what makes Here With You different

Before opening submissions to the public, moderation and safety resources are required (see M3).

### 4. Basic test coverage

There are no tests for the Here With You code yet. The existing specs only cover the template's admin and frontend.

- [ ] Unit tests for `noteStore` (rotation, no-repeat window, validation, storage unavailable)
- [ ] One e2e happy path each for receive and leave

---

## Core milestones

Each milestone is a point where we stop and decide whether to keep going.

### M1 — Prototype validated _(in progress)_

Done when: human-written seed notes are in, real people have tried it, and we have a sense of whether it's worth continuing and what makes it different.

### M2 — Notes are shared between people

The big one. A note written by one person reaches another.

- Move note storage into Postgres (Neon, through Vercel), in one `notes` table. `noteStore.ts` was written so the UI won't need to change.
- Writes go through a server endpoint with rate limiting
- Notes start as `pending` and are never shown to anyone until approved

Done when: a note written on one device can be received on another, but only after it's approved.

### M3 — Moderation is safe enough to launch

This is a hard requirement before any public launch (see the `TODO` in `noteStore.ts`). Anonymous notes sent to people who are struggling can do real harm.

- Automated screening: self-harm content, abuse, personal info, spam, links
- Human review queue (approve / reject / edit): the Neon table editor at first, then a small password-protected page before public launch
- A way for readers to report a note, which pulls it from rotation
- Written content guidelines that writers see before submitting
- Defined process for notes that indicate the writer is in crisis

Done when: we trust that a harmful note won't reach a reader, and we know what happens if one does.

### M4 — Public beta

- Privacy policy and terms (anonymous, but we still store text and metadata)
- Accessibility pass (WCAG 2.2 AA) across all flows
- Basic, privacy-respecting analytics: notes read, notes written, return visits
- Crisis help page reviewed by someone with relevant experience

Done when: strangers can use it without us in the room.

---

## Enhancement ideas

Not committed. Some of these may be bad ideas. Worth discussing once M2 is in place.

**For readers**
- "I needed this today." — a quiet text link that answers "Thank you for letting us know." Waits for the database, since nobody would receive it yet. A private count per note, never shown publicly; the browser remembers which notes were acknowledged
- Save a note to come back to on a hard day
- A "reading at 3am" mode: darker, quieter, with a gentle nudge toward the help page
- Read aloud / audio notes

**For writers**
- Writing prompts per topic, for people who don't know where to start
- Let writers know when their note is approved and live
- Gentle edit suggestions before submitting (e.g. "this reads like advice, try sharing what happened to you")

**Topics**
- Collect what people type into an "other" field to find the next topics
- Candidates: caregiving, illness, job loss, estrangement, moving far from home, pregnancy loss (several existing seed notes already fit these)
- Sub-topics or an optional time marker ("2 years out", "first week")

**Reach**
- Translations / notes in other languages
- Region-aware crisis numbers on the help page
- A printable or shareable card for a single note (careful: privacy and context)
- Partnerships with recovery groups, grief organizations, or counselors who could seed real notes

**Technical**
- Server-render the homepage note to remove the flash
- Smarter rotation: prefer notes that fewer people have seen
- Seeds and approved notes from the same source (the database) so there's one data path

---

## Open questions

- Should writers ever see that their note was read? Encouraging, or creates pressure?
- Do signatures make notes feel more real, or less safe?
- Is "Anything / Surprise Me" what most people choose? If so, do topics matter?
- How much moderation can we realistically staff, and what does that mean for how fast notes go live?
