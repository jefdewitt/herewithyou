import { describe, expect, it } from 'vitest'

import { formatNoteForSending } from './formatNoteForSending'

describe('formatNoteForSending', () => {
  it('sets the note apart and says where it came from', () => {
    const text = formatNoteForSending({
      note: { authorContext: undefined, body: '  First line.\n    Second line.  ', signature: 'Jef' },
    })

    expect(text).toBe(
      [
        'I read this note from someone on Here With You and wanted you to have it.',
        '· · ·',
        'First line.\nSecond line.',
        '— Jef',
        '· · ·',
        'Here With You is a place where people leave anonymous, kind words for anyone having a hard time. Every note is written by a real person and read by another before it’s shared.',
        'Read more notes: https://herewithyou.jefdewitt.com',
      ].join('\n\n'),
    )
  })

  it('leaves out a missing signature and context', () => {
    const text = formatNoteForSending({
      note: { authorContext: undefined, body: 'Just this.', signature: undefined },
    })

    expect(text).toContain('· · ·\n\nJust this.\n\n· · ·')
    expect(text).not.toContain('—')
  })
})
