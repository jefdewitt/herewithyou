'use client'

import type { Note } from '@/notes/types'

import { Letter, LetterPlaceholder } from '@/components/Letter'
import { SendNote } from '@/components/SendNote'
import { TopicSelector } from '@/components/TopicSelector'
import { getNextNote } from '@/notes/noteStore'
import { readableTopics } from '@/notes/seedNotes'
import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'

/** Must match the `hwy-letter-out` duration in styles.css. */
const LETTER_EXIT_MS = 180

export function ReceiveNote() {
  /** Notes read in this visit, oldest first. The last one is on screen. */
  const [readNotes, setReadNotes] = useState<Note[]>([])
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const letterRef = useRef<HTMLElement>(null)
  const shouldFocusLetterRef = useRef(false)
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)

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
    const letter = letterRef.current

    if (note && letter && shouldFocusLetterRef.current) {
      // Focusing a tall letter can scroll to its middle, so bring its top into view ourselves.
      letter.focus({ preventScroll: true })

      if (letter.getBoundingClientRect().top < 0) {
        letter.scrollIntoView({ block: 'start' })
      }

      shouldFocusLetterRef.current = false
    }
  }, [note])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  /** Lets the current letter lift away before the next one settles in its place. */
  const swapLetter = useCallback((swap: () => void) => {
    const finish = () => {
      exitTimerRef.current = null
      shouldFocusLetterRef.current = true
      setIsLeaving(false)
      swap()
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }

    setIsLeaving(true)
    exitTimerRef.current = setTimeout(finish, LETTER_EXIT_MS)
  }, [])

  const readAnother = useCallback(() => {
    if (selectedTopic === null || exitTimerRef.current) {
      return
    }

    const nextNote = getNextNote(selectedTopic, note?.id)

    // A topic with a single note hands back the same one, which shouldn't count as a step.
    if (nextNote.id === note?.id) {
      letterRef.current?.focus()
      return
    }

    swapLetter(() => setReadNotes((notes) => [...notes, nextNote]))
  }, [note, selectedTopic, swapLetter])

  const goBack = useCallback(() => {
    if (exitTimerRef.current) {
      return
    }

    swapLetter(() => setReadNotes((notes) => notes.slice(0, -1)))
  }, [swapLetter])

  return (
    <>
      {selectedTopic === null ? (
        <TopicSelector
          onSelect={setSelectedTopic}
          title="What are you going through?"
          topics={readableTopics}
        />
      ) : (
        <div className="hwy-receive">
          <h1 className="hwy-visually-hidden">A note from a stranger</h1>
          {note ? (
            <>
              <Letter
                aria-label="A note from a stranger"
                isLeaving={isLeaving}
                key={note.id}
                note={note}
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
              Another kind word
            </button>
            {hasPreviousNote && (
              <button className="hwy-button hwy-button--quiet" onClick={goBack} type="button">
                Go back
              </button>
            )}
            <Link className="hwy-button hwy-button--quiet" href="/leave">
              Leave someone a note
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
