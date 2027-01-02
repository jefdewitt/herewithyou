import { GET as readPublished } from '@/app/api/notes/published/route'
import { POST } from '@/app/api/reports/route'
import { REPORTS_PER_HOUR } from '@/notes/limits'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createTestDatabase } from './database/testDatabase'

// The real endpoints, talking to the real schema. Only Supabase's web layer is replaced.

const keys = { sb_publishable_test: 'anon', sb_secret_test: 'service_role' } as const
const MISSING_ID = '00000000-0000-4000-8000-00000000abcd'
const PUBLIC_BODY = 'SYNTHETIC TEST NOTE: this one is public and can be reported.'

let database: Awaited<ReturnType<typeof createTestDatabase>>
let publishedId: string
let pendingId: string

const report = (input: object | string, headers: Record<string, string> = {}) =>
  POST(
    new Request('http://localhost/api/reports', {
      body: typeof input === 'string' ? input : JSON.stringify(input),
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.1', ...headers },
      method: 'POST',
    }),
  )

const lookUp = (ids: string) =>
  readPublished(new NextRequest(`http://localhost/api/notes/published?ids=${ids}`))

const storedReports = async () =>
  (
    await database.db.query<{ details: null | string; note_id: string; reason: string }>(
      'select * from note_reports order by created_at',
    )
  ).rows

beforeEach(async () => {
  database = await createTestDatabase()

  const insert = async (body: string, status: string) => {
    const reviewed = status === 'published' ? 'now()' : 'null'
    const { rows } = await database.db.query<{ id: string }>(
      `insert into notes (body, category, status, reviewed_at, published_at)
       values ($1, 'grief', $2, ${reviewed}, ${reviewed}) returning id`,
      [body, status],
    )

    return rows[0].id
  }

  publishedId = await insert(PUBLIC_BODY, 'published')
  pendingId = await insert('SYNTHETIC TEST NOTE: this one is still waiting for review.', 'pending')

  vi.stubEnv('SUPABASE_URL', 'http://database.test')
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test')
  vi.stubEnv('RATE_LIMIT_SECRET', 'test')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit) => {
    const url = new URL(String(input))
    const role = keys[new Headers(init.headers).get('apikey') as keyof typeof keys]

    try {
      if (url.pathname === '/rest/v1/notes') {
        // PostgREST's `id=in.(a,b)`, read with the caller's role so the access rules apply.
        const ids = (url.searchParams.get('id') ?? '').replace(/^in\.\(|\)$/g, '').split(',')
        const rows = await database.queryAs(
          role,
          'select id, body, author_context, category from notes where id = any($1::uuid[])',
          [ids],
        )

        return Response.json(rows)
      }

      const name = url.pathname.split('/rpc/')[1]
      const args = Object.entries(JSON.parse(String(init.body)) as Record<string, unknown>)
      const call = `${name}(${args.map(([argument], index) => `${argument} => $${index + 1}`)})`
      const rows = await database.queryAs(
        role,
        `select ${call} as result`,
        args.map(([, value]) => value),
      )

      return Response.json(rows[0].result)
    } catch (error) {
      return Response.json({ code: 'XX000', message: String(error) }, { status: 400 })
    }
  })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('stores a report on a published note', async () => {
  const response = await report({
    details: '  It gives medical advice.  ',
    noteId: publishedId,
    reason: 'harmful_advice',
  })

  expect(response.status).toBe(201)
  expect(await storedReports()).toMatchObject([
    { details: 'It gives medical advice.', note_id: publishedId, reason: 'harmful_advice' },
  ])
})

it('thanks the reader but stores nothing for notes that are not public', async () => {
  expect((await report({ noteId: pendingId, reason: 'spam' })).status).toBe(201)
  expect((await report({ noteId: MISSING_ID, reason: 'spam' })).status).toBe(201)
  expect(await storedReports()).toEqual([])
})

it('refuses bad reports', async () => {
  const plainText = new Request('http://localhost/api/reports', {
    body: '{}',
    headers: { 'content-type': 'text/plain' },
    method: 'POST',
  })

  expect((await report({ noteId: publishedId, reason: 'boring' })).status).toBe(400)
  expect((await report({ noteId: 'seed-1', reason: 'spam' })).status).toBe(400)
  expect((await report({ details: 4, noteId: publishedId, reason: 'spam' })).status).toBe(400)
  expect(
    (await report({ details: 'x'.repeat(501), noteId: publishedId, reason: 'other' })).status,
  ).toBe(400)
  expect((await report('{')).status).toBe(400)
  expect((await POST(plainText)).status).toBe(415)
  expect(await storedReports()).toEqual([])
})

it('limits reports from one network', async () => {
  for (let count = 1; count <= REPORTS_PER_HOUR; count++) {
    expect((await report({ noteId: publishedId, reason: 'spam' })).status).toBe(201)
  }

  expect((await report({ noteId: publishedId, reason: 'spam' })).status).toBe(429)

  const otherNetwork = { 'x-forwarded-for': '198.51.100.7' }
  expect((await report({ noteId: publishedId, reason: 'spam' }, otherNetwork)).status).toBe(201)
})

it('gives a pocket only the notes that are public', async () => {
  const response = await lookUp(`${publishedId},${pendingId},${MISSING_ID}`)

  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({
    notes: [{ authorContext: null, body: PUBLIC_BODY, id: publishedId, topic: 'grief' }],
  })
})

it('drops a note from pockets as soon as it is withdrawn', async () => {
  await database.db.query(`update notes set status = 'withdrawn' where id = $1`, [publishedId])

  expect(await (await lookUp(publishedId)).json()).toEqual({ notes: [] })
})

it('refuses a bad pocket lookup', async () => {
  expect((await lookUp('')).status).toBe(400)
  expect((await lookUp('seed-1')).status).toBe(400)
  expect((await lookUp(Array(101).fill(publishedId).join(','))).status).toBe(400)
})
