import type { Note } from '@/notes/types'

import { PostageStamp } from '@/components/PostageStamp'
import React from 'react'

export const LETTER_SALUTATION = 'For whoever needs this,'

/** Resting angles in degrees. None is level, so a sheet always looks set down by hand. */
const tilts = [-0.7, 0.45, -0.35, 0.65, -0.55]

/** Renders a note on paper. Blank lines in the body become paragraphs. */
export function Letter({
  isLeaving = false,
  note,
  ref,
  ...rest
}: {
  /** Plays the exit animation. The caller swaps the note once it has finished. */
  isLeaving?: boolean
  note: Note
  ref?: React.Ref<HTMLElement>
} & React.HTMLAttributes<HTMLElement>) {
  const paragraphs = note.body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim().length > 0)
  const style = { '--hwy-tilt': `${getTilt({ id: note.id })}deg` } as React.CSSProperties

  return (
    <article
      className={`hwy-letter${isLeaving ? ' hwy-letter--leaving' : ''}`}
      ref={ref}
      style={style}
      {...rest}
    >
      <LetterSheet />
      <PostageStamp topic={note.topic} />
      <p className="hwy-letter__salutation">{LETTER_SALUTATION}</p>
      <div className="hwy-letter__body">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {note.signature ? <p className="hwy-letter__signature">— {note.signature}</p> : null}
      {note.authorContext ? <p className="hwy-letter__context">{note.authorContext}</p> : null}
    </article>
  )
}

/** An empty sheet that holds the letter's place until a note has loaded. */
export function LetterPlaceholder() {
  return (
    <div aria-hidden="true" className="hwy-letter hwy-letter--placeholder">
      <LetterSheet />
    </div>
  )
}

/** The paper itself: grain, shadow and a turned-up corner. Purely decorative. */
function LetterSheet() {
  return <span aria-hidden="true" className="hwy-letter__sheet" />
}

/** The same note always rests at the same angle, including when a reader goes back to it. */
function getTilt({ id }: { id: string }): number {
  const sum = [...id].reduce((total, character) => total + character.charCodeAt(0), 0)

  return tilts[sum % tilts.length]
}
