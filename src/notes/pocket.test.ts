import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MAX_POCKET_NOTES, parsePocketNoteIds, setNoteInPocket } from './pocket'

function createStorage({ isBroken = false } = {}) {
  const values = new Map<string, string>()

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (isBroken) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      }

      values.set(key, value)
    },
  }
}

describe('the pocket', () => {
  let changes: number

  beforeEach(() => {
    changes = 0
    vi.stubGlobal('window', {
      dispatchEvent: () => {
        changes += 1
      },
      localStorage: createStorage(),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const storedIds = () => parsePocketNoteIds(window.localStorage.getItem('hwy:pocket'))

  it('pockets notes newest first, once each, and tells listeners', () => {
    setNoteInPocket({ id: 'seed-1', isInPocket: true })
    setNoteInPocket({ id: 'seed-2', isInPocket: true })
    setNoteInPocket({ id: 'seed-1', isInPocket: true })

    expect(storedIds()).toEqual(['seed-1', 'seed-2'])
    expect(changes).toBe(3)
  })

  it('takes a note out', () => {
    setNoteInPocket({ id: 'seed-1', isInPocket: true })
    setNoteInPocket({ id: 'seed-2', isInPocket: true })
    setNoteInPocket({ id: 'seed-1', isInPocket: false })

    expect(storedIds()).toEqual(['seed-2'])
  })

  it('stops growing at the limit, dropping the oldest', () => {
    for (let index = 0; index <= MAX_POCKET_NOTES; index += 1) {
      setNoteInPocket({ id: `note-${index}`, isInPocket: true })
    }

    expect(storedIds()).toHaveLength(MAX_POCKET_NOTES)
    expect(storedIds()[0]).toBe(`note-${MAX_POCKET_NOTES}`)
    expect(storedIds()).not.toContain('note-0')
  })

  it('says so when the browser will not save anything', () => {
    vi.stubGlobal('window', { dispatchEvent: () => {}, localStorage: createStorage({ isBroken: true }) })

    expect(setNoteInPocket({ id: 'seed-1', isInPocket: true })).toBe(false)
  })

  it('ignores a stored value that is not a list of ids', () => {
    expect(parsePocketNoteIds('not json')).toEqual([])
    expect(parsePocketNoteIds('{"id":"seed-1"}')).toEqual([])
    expect(parsePocketNoteIds('["seed-1", 4, null]')).toEqual(['seed-1'])
    expect(parsePocketNoteIds(null)).toEqual([])
  })
})
