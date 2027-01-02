/**
 * Where readers' notes come from: the database when it has published notes, otherwise the notes
 * that ship with the site. Once the database fails or turns out empty, the rest of the visit
 * uses the shipped notes, so readers never wait on it twice.
 */
import type { Note } from './types'

import { TOPIC_ANYTHING } from '@/topics/config'

import { getNextNote as getNextShippedNote } from './noteStore'
import { readableTopics as shippedTopics } from './seedNotes'

const TIMEOUT_MS = 4000
/** The read endpoint accepts up to this many ids to skip. */
const MAX_EXCLUDED = 20
const uuidPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

let isDatabaseUnavailable = false

type PublishedNote = { authorContext: null | string; body: string; id: string; topic: string }

export function isPublishedNoteId(id: string): boolean {
  return uuidPattern.test(id)
}

/**
 * A note the reader hasn't just seen. Returns the current note when it's the only one in the topic,
 * so the caller can say so. A topic with nothing in it gives a note from any topic.
 */
export async function getNextNote({
  currentNoteId,
  shownIds = [],
  topic,
}: {
  currentNoteId?: string
  shownIds?: string[]
  topic: string
}): Promise<Note> {
  const current = currentNoteId && isPublishedNoteId(currentNoteId) ? [currentNoteId] : []
  const recent = [...new Set([...current, ...shownIds.filter(isPublishedNoteId).reverse()])]
  const attempts: [string, string[]][] = [
    [topic, recent.slice(0, MAX_EXCLUDED)],
    [topic, current],
    [topic, []],
  ]

  if (topic !== TOPIC_ANYTHING) {
    attempts.push([TOPIC_ANYTHING, current])
  }

  for (const [attemptTopic, excludeIds] of attempts) {
    const note = await fetchPublishedNote({ excludeIds, topic: attemptTopic })

    if (note === undefined) {
      break
    }

    if (note) {
      return note
    }

    if (attemptTopic === TOPIC_ANYTHING && excludeIds.length === 0) {
      // Nothing is published yet.
      isDatabaseUnavailable = true
      break
    }
  }

  return getNextShippedNote(topic, currentNoteId)
}

/** Topics with something to read, in display order. */
export async function getReadableTopics(): Promise<string[]> {
  if (!isDatabaseUnavailable) {
    try {
      const { topics } = await getJSON<{ topics: string[] }>('/api/topics')

      if (topics.length > 0) {
        return topics
      }
    } catch {
      // Fall through to the shipped notes.
    }
  }

  return shippedTopics
}

/**
 * The published notes among `ids`, for the reader's pocket. Notes taken down are simply missing.
 * `undefined` when the database can't be asked.
 */
export async function getPublishedNotes(ids: string[]): Promise<Note[] | undefined> {
  const publishedIds = ids.filter(isPublishedNoteId)

  if (publishedIds.length === 0) {
    return []
  }

  try {
    const { notes } = await getJSON<{ notes: PublishedNote[] }>(
      `/api/notes/published?${new URLSearchParams({ ids: publishedIds.join(',') })}`,
    )

    return notes.map(toNote)
  } catch {
    return undefined
  }
}

/** `null` when nothing matches, `undefined` when the database can't be used. */
async function fetchPublishedNote({
  excludeIds,
  topic,
}: {
  excludeIds: string[]
  topic: string
}): Promise<Note | null | undefined> {
  if (isDatabaseUnavailable) {
    return undefined
  }

  const params = new URLSearchParams({ topic })

  if (excludeIds.length > 0) {
    params.set('exclude', excludeIds.join(','))
  }

  try {
    const { note } = await getJSON<{ note: null | PublishedNote }>(`/api/notes/next?${params}`)

    return note ? toNote(note) : null
  } catch {
    isDatabaseUnavailable = true
    return undefined
  }
}

async function getJSON<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) })

  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`)
  }

  return (await response.json()) as T
}

function toNote({ authorContext, body, id, topic }: PublishedNote): Note {
  return { authorContext: authorContext ?? undefined, body, id, source: 'published', topic }
}
