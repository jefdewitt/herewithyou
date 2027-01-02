'use client'

import type { Note } from '@/notes/types'

import { Letter } from '@/components/Letter'
import { getAllNotes } from '@/notes/noteStore'
import { setNoteInPocket, usePocketNoteIds } from '@/notes/pocket'
import { getPublishedNotes, isPublishedNoteId } from '@/notes/readNotes'
import React, { useEffect, useId, useMemo, useRef, useState } from 'react'

/**
 * "Your pocket" in the header, and the drawer it opens. The button appears once a note is in
 * the pocket, so the header stays quiet until then.
 */
export function Pocket() {
  const pocketIds = usePocketNoteIds()
  const drawerRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  /** Database notes, looked up by id. `undefined` until they've been asked for. */
  const [publishedNotes, setPublishedNotes] = useState<Note[] | undefined>(undefined)
  const publishedIdsKey = (pocketIds ?? []).filter(isPublishedNoteId).sort().join(',')

  useEffect(() => {
    let isCurrent = true

    void getPublishedNotes(publishedIdsKey ? publishedIdsKey.split(',') : []).then((found) => {
      if (isCurrent) {
        // If the database can't be asked, show nothing rather than notes that may be taken down.
        setPublishedNotes(found ?? [])
      }
    })

    return () => {
      isCurrent = false
    }
  }, [publishedIdsKey])

  const notes = useMemo(() => {
    if (pocketIds === null) {
      return []
    }

    const notesById = new Map(
      [...getAllNotes(), ...(publishedNotes ?? [])].map((note) => [note.id, note]),
    )

    // Notes no longer on the site are left out.
    return pocketIds.flatMap((id) => notesById.get(id) ?? [])
  }, [pocketIds, publishedNotes])

  const close = () => drawerRef.current?.close()

  return (
    <>
      {notes.length > 0 && (
        <button
          aria-haspopup="dialog"
          className="hwy-pocket-button"
          onClick={() => drawerRef.current?.showModal()}
          type="button"
        >
          <PocketMark />
          Your pocket ({notes.length})
        </button>
      )}
      <dialog
        aria-labelledby={headingId}
        className="hwy-pocket"
        // A click on the dimmed backdrop lands on the dialog itself, outside the panel.
        onClick={(event) => event.target === event.currentTarget && close()}
        ref={drawerRef}
      >
        <div className="hwy-pocket__panel">
          <div className="hwy-pocket__top">
            <h2 className="hwy-pocket__heading" id={headingId}>
              Your pocket
            </h2>
            <button className="hwy-send__button" onClick={close} type="button">
              Close
            </button>
          </div>
          <p className="hwy-pocket__intro">
            Notes that helped you, kept for hard days. They’re saved only in this browser, and
            nobody else can see them.
          </p>
          {notes.length === 0 ? (
            <p className="hwy-pocket__intro">
              Your pocket is empty. When a note helps, choose “This helped me” under it.
            </p>
          ) : (
            <ul className="hwy-pocket__list">
              {notes.map((note) => (
                <li className="hwy-pocket__item" key={note.id}>
                  <Letter aria-label="A note in your pocket" note={note} />
                  <button
                    className="hwy-send__button"
                    onClick={() => setNoteInPocket({ id: note.id, isInPocket: false })}
                    type="button"
                  >
                    Take out of pocket
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  )
}

function PocketMark() {
  return (
    <svg aria-hidden="true" className="hwy-pocket-button__icon" viewBox="0 0 20 20">
      <path d="M4 3.5h12v7a6 6 0 0 1-12 0z" />
      <path className="hwy-pocket-button__stitch" d="M4 7h12" />
    </svg>
  )
}
