import type { Note } from './types'

/** Deliberately vague: a subject line can be seen by people other than the person it's for. */
export const SEND_SUBJECT = 'A note for you'

/** Plain-text version of a note. Says up front that the sender didn't write it. */
export function formatNoteForSending({ note }: { note: Pick<Note, 'body' | 'signature'> }): string {
  const body = note.body
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim()

  return [
    'I read this note from a stranger and wanted you to have it.',
    note.signature ? `${body}\n\n— ${note.signature}` : body,
    'From Here With You',
  ].join('\n\n')
}
