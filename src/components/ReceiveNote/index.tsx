'use client'

import type { Note } from '@/notes/types'

import { HelpedNote } from '@/components/HelpedNote'
import { Letter, LetterPlaceholder } from '@/components/Letter'
import { ReportNote } from '@/components/ReportNote'
import { SendNote } from '@/components/SendNote'
import { TopicSelector } from '@/components/TopicSelector'
import { getNextNote, getReadableTopics } from '@/notes/readNotes'
import { readableTopics as shippedTopics } from '@/notes/seedNotes'
import { getTopicLabel, TOPIC_ANYTHING } from '@/topics/config'
import Link from 'next/link'
import React, { useEffect, useId, useRef, useState } from 'react'

/** Must match the `hwy-letter-out` duration in styles.css. */
const LETTER_EXIT_MS = 220

/** Shows a note straight away. Choosing a topic is there for people who want it. */
export function ReceiveNote() {
  /** Notes read in this visit, oldest first. The last one is on screen. */
  const [readNotes, setReadNotes] = useState<Note[]>([])
  /** `null` until the reader asks for a topic. Notes then come from all of them. */
  const [selectedTopic, setSelectedTopic] = useState<null | string>(null)
  const [message, setMessage] = useState('')
  const [isLeaving, setIsLeaving] = useState(false)
  /** Only the first note waits a beat before it appears. */
  const [hasSwapped, setHasSwapped] = useState(false)
  const [topics, setTopics] = useState<string[]>(shippedTopics)
  const letterRef = useRef<HTMLElement>(null)
  const shouldFocusLetterRef = useRef(false)
  const exitTimerRef = useRef<null | ReturnType<typeof setTimeout>>(null)
  /** Set while the next note is on its way, so a second click doesn't fetch another. */
  const isFetchingRef = useRef(false)
  const promptId = useId()

  const note = readNotes.at(-1)
  const hasPreviousNote = readNotes.length > 1

  useEffect(() => {
    let isCurrent = true

    // The first note is always about sobriety, since that's who Here With You is for first.
    // Random, so it can't be chosen during prerendering.
    void getNextNote({ topic: 'sobriety' }).then((firstNote) => {
      if (isCurrent) {
        setReadNotes([firstNote])
      }
    })
    void getReadableTopics().then((readable) => {
      if (isCurrent) {
        setTopics(readable)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    if (note && shouldFocusLetterRef.current) {
      shouldFocusLetterRef.current = false
      focusLetter(letterRef.current)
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
  const swapLetter = ({
    message: nextMessage = '',
    notes,
  }: {
    message?: string
    notes: Note[]
  }) => {
    const finish = () => {
      exitTimerRef.current = null
      shouldFocusLetterRef.current = true
      setHasSwapped(true)
      setIsLeaving(false)
      setMessage(nextMessage)
      setReadNotes(notes)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }

    setIsLeaving(true)
    exitTimerRef.current = setTimeout(finish, LETTER_EXIT_MS)
  }

  /** Runs `action` unless a note is already on its way or leaving. */
  const whenIdle = async (action: () => Promise<void>) => {
    if (!note || exitTimerRef.current || isFetchingRef.current) {
      return
    }

    isFetchingRef.current = true

    try {
      await action()
    } finally {
      isFetchingRef.current = false
    }
  }

  const fetchNote = (topic: string) =>
    getNextNote({ currentNoteId: note?.id, shownIds: readNotes.map(({ id }) => id), topic })

  const readAnother = () =>
    whenIdle(async () => {
      if (!note) {
        return
      }

      const nextNote = await fetchNote(selectedTopic ?? TOPIC_ANYTHING)

      if (nextNote.id !== note.id) {
        swapLetter({ notes: [...readNotes, nextNote] })
        return
      }

      // The topic has nothing else to read, so carry on with the others instead of stopping here.
      setSelectedTopic(null)
      swapLetter({
        message: `That’s the only note under “${getTopicLabel(note.topic)}” so far, so here’s one about something else.`,
        notes: [...readNotes, await fetchNote(TOPIC_ANYTHING)],
      })
    })

  const chooseTopic = (topic: string) =>
    whenIdle(async () => {
      if (!note) {
        return
      }

      setSelectedTopic(topic)

      const nextNote = await fetchNote(topic)

      if (nextNote.id === note.id) {
        setMessage(`This is the only note under “${getTopicLabel(topic)}” so far.`)
        focusLetter(letterRef.current)
        return
      }

      swapLetter({ notes: [...readNotes, nextNote] })
    })

  const goBack = () => {
    if (exitTimerRef.current) {
      return
    }

    swapLetter({ notes: readNotes.slice(0, -1) })
  }

  return (
    <>
      {note ? (
        <Letter
          aria-label="A note from a stranger"
          data-first={hasSwapped ? undefined : ''}
          isLeaving={isLeaving}
          key={note.id}
          note={note}
          ref={letterRef}
          tabIndex={-1}
        />
      ) : (
        <LetterPlaceholder />
      )}
      <div className="hwy-letter-footer">
        <p className="hwy-letter-message" role="status">
          {message}
        </p>
        {note && (
          <div className="hwy-letter-tools">
            <SendNote key={`send-${note.id}`} note={note} />
            <HelpedNote key={`helped-${note.id}`} note={note} />
          </div>
        )}
        {note && <ReportNote key={`report-${note.id}`} note={note} />}
      </div>
      <div className="hwy-actions">
        <button className="hwy-button hwy-button--primary" onClick={readAnother} type="button">
          Another kind word
        </button>
        <Link className="hwy-button hwy-button--quiet" href="/leave">
          Leave someone a note
        </Link>
        {hasPreviousNote && (
          <button className="hwy-button hwy-button--quiet" onClick={goBack} type="button">
            Go back
          </button>
        )}
      </div>
      <details className="hwy-find">
        <summary className="hwy-find__summary">Find a note for what you’re going through.</summary>
        <p className="hwy-find__prompt" id={promptId}>
          What could you use a little help with today?
        </p>
        <TopicSelector
          labelledBy={promptId}
          onSelect={chooseTopic}
          selectedTopic={selectedTopic}
          topics={topics}
        />
      </details>
    </>
  )
}

function focusLetter(letter: HTMLElement | null): void {
  if (!letter) {
    return
  }

  // Focusing a tall letter can scroll to its middle, so bring its top into view ourselves.
  letter.focus({ preventScroll: true })

  if (letter.getBoundingClientRect().top < 0) {
    letter.scrollIntoView({ block: 'start' })
  }
}
