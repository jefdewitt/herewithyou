'use client'

import type { Note } from '@/notes/types'

import { setNoteInPocket, usePocketNoteIds } from '@/notes/pocket'
import React, { useState } from 'react'

type Status = 'idle' | 'removed' | 'saved' | 'storageFailed'

/**
 * A quiet "this helped me" that saves the note to the reader's pocket for hard days.
 * There's no count and nobody is told: it stays in this browser.
 */
export function HelpedNote({ note }: { note: Note }) {
  const pocketIds = usePocketNoteIds()
  const [status, setStatus] = useState<Status>('idle')
  const isInPocket = pocketIds?.includes(note.id) ?? false

  const toggle = () => {
    if (!setNoteInPocket({ id: note.id, isInPocket: !isInPocket })) {
      setStatus('storageFailed')
      return
    }

    setStatus(isInPocket ? 'removed' : 'saved')
  }

  return (
    <div className="hwy-helped">
      <button
        aria-pressed={isInPocket}
        className="hwy-send__button hwy-helped__button"
        disabled={pocketIds === null}
        onClick={toggle}
        type="button"
      >
        <SunMark />
        This helped me
      </button>
      <p className="hwy-send__status hwy-helped__status" role="status">
        {status === 'saved' && 'Saved to your pocket for hard days.'}
        {status === 'removed' && 'Taken out of your pocket.'}
        {status === 'storageFailed' &&
          'Couldn’t save it. This browser isn’t letting the site keep anything.'}
      </p>
    </div>
  )
}

/** A small sun, drawn in outline. It fills in once the note is in the pocket. */
function SunMark() {
  return (
    <svg aria-hidden="true" className="hwy-helped__sun" viewBox="0 0 20 20">
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
    </svg>
  )
}
