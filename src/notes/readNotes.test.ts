import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const PUBLISHED_ID = '11111111-1111-4111-8111-111111111111'
const OTHER_ID = '22222222-2222-4222-8222-222222222222'
const published = (id: string, topic = 'sobriety') => ({
  authorContext: null,
  body: 'SYNTHETIC TEST NOTE from the database.',
  id,
  topic,
})

let requests: string[]

/** A fresh copy each time, since the module remembers a failed database for the visit. */
const load = async () => {
  vi.resetModules()
  return import('./readNotes')
}

const answerWith = (answer: (url: URL) => Response) =>
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input, 'http://localhost')
    requests.push(`${url.pathname}${url.search}`)
    return answer(url)
  })

beforeEach(() => {
  requests = []
  const values = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('reads from the database when it has notes', async () => {
  answerWith(() => Response.json({ note: published(PUBLISHED_ID) }))
  const { getNextNote } = await load()

  expect(await getNextNote({ topic: 'sobriety' })).toMatchObject({
    id: PUBLISHED_ID,
    source: 'published',
  })
})

it('skips notes already shown, and only sends database ids', async () => {
  answerWith(() => Response.json({ note: published(OTHER_ID) }))
  const { getNextNote } = await load()

  await getNextNote({ currentNoteId: PUBLISHED_ID, shownIds: ['seed-1', PUBLISHED_ID], topic: 'grief' })

  expect(requests[0]).toBe(`/api/notes/next?topic=grief&exclude=${PUBLISHED_ID}`)
})

it('falls back to the shipped notes when the database is down, and stops asking', async () => {
  answerWith(() => Response.json({ error: 'down' }, { status: 503 }))
  const { getNextNote } = await load()

  expect((await getNextNote({ topic: 'sobriety' })).source).toBe('seed')
  expect((await getNextNote({ topic: 'sobriety' })).source).toBe('seed')
  expect(requests).toHaveLength(1)
})

it('falls back to the shipped notes when nothing is published yet', async () => {
  answerWith(() => Response.json({ note: null }))
  const { getNextNote } = await load()

  expect((await getNextNote({ topic: 'sobriety' })).source).toBe('seed')

  const asked = requests.length
  await getNextNote({ topic: 'sobriety' })
  expect(requests).toHaveLength(asked)
})

it('returns the current note when it is the only one in its topic', async () => {
  answerWith((url) =>
    Response.json({ note: url.searchParams.get('exclude') ? null : published(PUBLISHED_ID, 'grief') }),
  )
  const { getNextNote } = await load()

  expect((await getNextNote({ currentNoteId: PUBLISHED_ID, topic: 'grief' })).id).toBe(PUBLISHED_ID)
})

it('uses the shipped topics when the database has none', async () => {
  answerWith(() => Response.json({ topics: [] }))
  const { getReadableTopics } = await load()
  const { readableTopics } = await import('./seedNotes')

  expect(await getReadableTopics()).toEqual(readableTopics)
})

it('looks up only database ids for the pocket, and says when it cannot', async () => {
  answerWith(() => Response.json({ error: 'down' }, { status: 503 }))
  const { getPublishedNotes } = await load()

  expect(await getPublishedNotes(['seed-1'])).toEqual([])
  expect(requests).toEqual([])
  expect(await getPublishedNotes(['seed-1', PUBLISHED_ID])).toBeUndefined()
  expect(requests).toEqual([`/api/notes/published?ids=${PUBLISHED_ID}`])
})
