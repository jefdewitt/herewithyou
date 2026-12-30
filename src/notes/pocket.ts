/**
 * The reader's pocket: notes they marked "This helped me", saved only in their own browser for
 * hard days. Nothing is sent anywhere or counted, so it's private, not a "like".
 *
 * Only ids are stored. The note itself is looked up each time, so a note that's taken down
 * disappears from the pocket too.
 */
import { useMemo, useSyncExternalStore } from 'react'

const pocketKey = 'hwy:pocket'
const changeEvent = 'hwy:pocket-change'

/** Plenty for anyone, and keeps the list from growing without end. */
export const MAX_POCKET_NOTES = 100

/** Reads the stored list, ignoring anything that isn't a list of ids. Newest first. */
export function parsePocketNoteIds(raw: null | string): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? '[]')

    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

/** Puts a note in the pocket or takes it out. Returns false if the browser won't save anything. */
export function setNoteInPocket({ id, isInPocket }: { id: string; isInPocket: boolean }): boolean {
  const otherIds = parsePocketNoteIds(readStoredList()).filter((pocketId) => pocketId !== id)
  const ids = isInPocket ? [id, ...otherIds].slice(0, MAX_POCKET_NOTES) : otherIds

  try {
    window.localStorage.setItem(pocketKey, JSON.stringify(ids))
  } catch {
    return false
  }

  window.dispatchEvent(new Event(changeEvent))

  return true
}

/** The pocket's note ids, up to date across components and tabs. `null` until the browser is read. */
export function usePocketNoteIds(): null | string[] {
  const raw = useSyncExternalStore(subscribe, readStoredListOrEmpty, () => null)

  return useMemo(() => (raw === null ? null : parsePocketNoteIds(raw)), [raw])
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === pocketKey || event.key === null) {
      onChange()
    }
  }

  window.addEventListener(changeEvent, onChange)
  window.addEventListener('storage', onStorage)

  return () => {
    window.removeEventListener(changeEvent, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

function readStoredList(): null | string {
  try {
    return window.localStorage.getItem(pocketKey)
  } catch {
    return null
  }
}

/** Distinguishes "read, and empty" from "not read yet" (`null`, during prerendering). */
function readStoredListOrEmpty(): string {
  return readStoredList() ?? '[]'
}
