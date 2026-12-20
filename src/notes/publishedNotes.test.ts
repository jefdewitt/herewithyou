import { GET as getNextNote } from '@/app/api/notes/next/route'
import { GET as getTopics } from '@/app/api/topics/route'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: async () => {},
}))

const ID = '00000000-0000-4000-8000-000000000001'
const fetchMock = vi.fn<typeof fetch>()

const request = (query = '') =>
  getNextNote(new NextRequest(`http://localhost/api/notes/next${query}`))

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('SUPABASE_URL', 'http://database.test')
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  fetchMock.mockReset()
})

it('returns only public fields, uncached, even if the database sends more', async () => {
  fetchMock.mockResolvedValue(
    Response.json([
      {
        author_context: null,
        body: 'SYNTHETIC',
        category: 'grief',
        id: ID,
        moderation_reason: 'private',
        status: 'held',
      },
    ]),
  )
  const response = await request(`?topic=grief&exclude=${ID}`)

  expect(await response.json()).toEqual({
    note: { authorContext: null, body: 'SYNTHETIC', id: ID, topic: 'grief' },
  })
  expect(response.headers.get('Cache-Control')).toBe('no-store')

  const [url, init] = fetchMock.mock.calls[0]
  expect(String(url)).toBe('http://database.test/rest/v1/rpc/random_published_note')
  expect(init?.cache).toBe('no-store')
  expect(JSON.parse(String(init?.body))).toEqual({ p_category: 'grief', p_exclude: [ID] })
})

it('returns null when nothing matches', async () => {
  fetchMock.mockResolvedValue(Response.json([]))
  expect(await (await request()).json()).toEqual({ note: null })
})

it.each(['?topic=unknown', '?topic=constructor', '?exclude=1', `?exclude=${`${ID},`.repeat(21)}`])(
  'refuses %s without asking the database',
  async (query) => {
    expect((await request(query)).status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  },
)

it('hides the details when the database fails or is not set up', async () => {
  fetchMock.mockImplementation(async () =>
    Response.json({ message: 'secret detail' }, { status: 500 }),
  )
  const failed = await request()
  expect(failed.status).toBe(503)
  expect(await failed.text()).not.toContain('secret detail')
  expect((await getTopics()).status).toBe(503)

  vi.stubEnv('SUPABASE_URL', '')
  expect((await request()).status).toBe(503)
})

it('lists topics in display order', async () => {
  fetchMock.mockResolvedValue(
    Response.json([{ category: 'grief' }, { category: 'other' }, { category: 'sobriety' }]),
  )
  expect(await (await getTopics()).json()).toEqual({ topics: ['sobriety', 'grief'] })
})
