'use client'

import type { Note } from '@/notes/types'

import { Letter, LetterPlaceholder } from '@/components/Letter'
import { getNextNote } from '@/notes/noteStore'
import React, { useEffect, useState } from 'react'

/** Greets visitors with a sobriety note, since that's who Here With You is for first. */
export function HomeNoteDisplay() {
  const [note, setNote] = useState<Note | null>(null)

  useEffect(() => {
    // Random and localStorage-backed, so it can't run during prerendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNote(getNextNote('sobriety'))
  }, [])

  if (!note) {
    return <LetterPlaceholder />
  }

  return (
    <Letter aria-label="A stranger left this for you" body={note.body} signature={note.signature} />
  )
}
