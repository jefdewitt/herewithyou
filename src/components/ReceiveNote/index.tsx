'use client'

import type { Note } from '@/notes/types'

import { Letter, LetterPlaceholder } from '@/components/Letter'
import { SendNote } from '@/components/SendNote'
import { TopicSelector } from '@/components/TopicSelector'
import { getNextNote } from '@/notes/noteStore'
import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'

export function ReceiveNote() {
  /** Notes read in this visit, oldest first. The last one is on screen. */
  const [readNotes, setReadNotes] = useState<Note[]>([])
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const letterRef = useRef<HTMLElement>(null)
  const shouldFocusLetterRef = useRef(false)

  const note = readNotes.at(-1)
  const hasPreviousNote = readNotes.length > 1

  useEffect(() => {
    if (selectedTopic !== null) {
      // Reads and writes localStorage, so it can't run during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReadNotes([getNextNote(selectedTopic)])
    }
  }, [selectedTopic])

  useEffect(() => {
    if (note && shouldFocusLetterRef.current) {
      letterRef.current?.focus()
      shouldFocusLetterRef.current = false
    }
  }, [note])

  const readAnother = useCallback(() => {
    if (selectedTopic === null) {
      return
    }

    const nextNote = getNextNote(selectedTopic)

    // A topic with a single note hands back the same one, which shouldn't count as a step.
    if (nextNote.id === note?.id) {
      letterRef.current?.focus()
      return
    }

    shouldFocusLetterRef.current = true
    setReadNotes((notes) => [...notes, nextNote])
  }, [note, selectedTopic])

  const goBack = useCallback(() => {
    shouldFocusLetterRef.current = true
    setReadNotes((notes) => notes.slice(0, -1))
  }, [])

  return (
    <>
      {selectedTopic === null ? (
        <TopicSelector onSelect={setSelectedTopic} title="What are you going through?" />
      ) : (
        <div className="hwy-receive">
          <h1 className="hwy-visually-hidden">A note from a stranger</h1>
          {note ? (
            <>
              <Letter
                aria-label="A note from a stranger"
                body={note.body}
                signature={note.signature}
                key={note.id}
                ref={letterRef}
                tabIndex={-1}
              />
              <div className="hwy-letter-footer">
                <p className="hwy-note-context">Someone wanted you to have this.</p>
                <SendNote key={note.id} note={note} />
              </div>
            </>
          ) : (
            <LetterPlaceholder />
          )}
          <div className="hwy-actions">
            <button className="hwy-button hwy-button--primary" onClick={readAnother} type="button">
              Read another note
            </button>
            {hasPreviousNote && (
              <button className="hwy-button hwy-button--quiet" onClick={goBack} type="button">
                Go back
              </button>
            )}
            <Link className="hwy-button hwy-button--quiet" href="/leave">
              Leave one for someone else
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
