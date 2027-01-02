import type { Note } from './types'

/** Deliberately vague: a subject line can be seen by people other than the person it's for. */
export const SEND_SUBJECT = 'A note for you'

const SITE_URL = 'https://herewithyou.jefdewitt.com'

/** Sets the note apart from the words around it, in any email or messaging app. */
const DIVIDER = '· · ·'

/**
 * Plain-text version of a note. Says up front that the sender didn't write it, and where it came
 * from, so it doesn't read as the sender's own words or as spam.
 */
export function formatNoteForSending({
  note,
}: {
  note: Pick<Note, 'authorContext' | 'body' | 'signature'>
}): string {
  const body = note.body
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim()

  return [
    'I read this note from someone on Here With You and wanted you to have it.',
    DIVIDER,
    body,
    note.signature && `— ${note.signature}`,
    note.authorContext,
    DIVIDER,
    'Here With You is a place where people leave anonymous, kind words for anyone having a hard time. Every note is written by a real person and read by another before it’s shared.',
    `Read more notes: ${SITE_URL}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}
