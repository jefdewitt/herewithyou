'use client'

import type { Note } from '@/notes/types'

import { Letter } from '@/components/Letter'
import { getNextNote } from '@/notes/noteStore'
import React, { useEffect, useState } from 'react'

export function HomeNoteDisplay() {
  const [note, setNote] = useState<Note | null>(null)

  useEffect(() => {
    try {
      const randomNote = getNextNote('anything')
      // Random and localStorage-backed, so it can't run during prerendering.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNote(randomNote)
    } catch {
      // If no notes are available, gracefully degrade to showing nothing
      setNote(null)
    }
  }, [])

  if (!note) {
    return null
  }

  return (
    <Letter aria-label="A stranger left this for you" body={note.body} signature={note.signature} />
  )
}
