/**
 * The notes that ship with the site, used when the database can't be reached or has nothing
 * published. Remembers recently shown notes in localStorage to avoid repeats.
 */
import type { Note } from './types'

import { seedNotes } from './seedNotes'

const recentlyShownKey = 'hwy:recently-shown'

export function getAllNotes(): Note[] {
  return seedNotes
}

/**
 * Picks a random note, avoiding the ones this browser has seen most recently. Pass the note on
 * screen as `currentNoteId`: after going back, it's no longer the most recent one.
 */
export function getNextNote(topic: string | 'anything', currentNoteId?: string): Note {
  const notes = getAllNotes()
  const matchingNotes = notes.filter((note) => note.topic === topic)
  // A topic nobody has written about yet falls back to every note.
  const topicNotes = matchingNotes.length > 0 ? matchingNotes : notes
  const recentlyShownIds = readJSON<string[]>({ fallback: [], key: recentlyShownKey })
  // Keep a window large enough to avoid repeats, but small enough that every note stays in rotation.
  const avoidWindow = Math.min(Math.floor(topicNotes.length / 2), 10)
  const avoidIds = new Set(recentlyShownIds.slice(-avoidWindow))
  const otherNotes = topicNotes.filter((note) => note.id !== currentNoteId)
  const candidates = otherNotes.filter((note) => !avoidIds.has(note.id))
  const pool = [candidates, otherNotes, topicNotes].find((notes) => notes.length > 0) ?? []
  const note = pool[Math.floor(Math.random() * pool.length)]!

  markRecentlyShown({ id: note.id })

  return note
}

function markRecentlyShown({ id }: { id: string }): void {
  const recentlyShownIds = readJSON<string[]>({ fallback: [], key: recentlyShownKey })
  const updatedIds = [...recentlyShownIds.filter((shownId) => shownId !== id), id].slice(-20)

  writeJSON({ key: recentlyShownKey, value: updatedIds })
}

function readJSON<T>({ fallback, key }: { fallback: T; key: string }): T {
  try {
    const raw = window.localStorage.getItem(key)

    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON({ key, value }: { key: string; value: unknown }): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode, quota). Repeats just become more likely.
  }
}
