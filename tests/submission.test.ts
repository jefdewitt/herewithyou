import { GET as readNote } from '@/app/api/notes/next/route'
import { POST } from '@/app/api/notes/route'
import { NOTES_PER_DAY } from '@/notes/limits'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createTestDatabase } from './database/testDatabase'

// The real endpoints, talking to the real schema. Only Supabase's web layer is replaced.

const BODY = 'SYNTHETIC TEST NOTE: one hour at a time is plenty.'
const keys = { sb_publishable_test: 'anon', sb_secret_test: 'service_role' } as const

let database: Awaited<ReturnType<typeof createTestDatabase>>

const send = (input: object | string = {}, headers: Record<string, string> = {}) =>
  POST(
    new Request('http://localhost/api/notes', {
      body:
        typeof input === 'string'
          ? input
          : JSON.stringify({ body: BODY, hasAgreed: true, topic: 'sobriety', ...input }),
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.1', ...headers },
      method: 'POST',
    }),
  )

const storedNotes = async () =>
  (
    await database.db.query<{ body: string; screening_flags: { ruleId: string }[]; status: string }>(
      'select * from notes order by created_at',
    )
  ).rows

beforeEach(async () => {
  database = await createTestDatabase()
  vi.stubEnv('SUPABASE_URL', 'http://database.test')
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test')
  vi.stubEnv('RATE_LIMIT_SECRET', 'test')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit) => {
    const name = String(input).split('/rpc/')[1]
    const key = new Headers(init.headers).get('apikey') as keyof typeof keys
    const args = Object.entries(JSON.parse(String(init.body)) as Record<string, unknown>)
    const isTable = name === 'random_published_note'
    const call = `${name}(${args.map(([argument], index) => `${argument} => $${index + 1}`)})`

    try {
      const rows = await database.queryAs(
        keys[key],
        isTable ? `select * from ${call}` : `select ${call} as result`,
        args.map(([argument, value]) => (argument === 'p_flags' ? JSON.stringify(value) : value)),
      )

      return Response.json(isTable ? rows : rows[0].result)
    } catch (error) {
      return Response.json({ code: 'XX000', message: String(error) }, { status: 400 })
    }
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('queues a note that no rule matches, and shows it to nobody', async () => {
  const response = await send()

  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ showHelp: false })
  expect(await storedNotes()).toMatchObject([{ body: BODY, screening_flags: [], status: 'pending' }])

  const read = await readNote(new NextRequest('http://localhost/api/notes/next'))
  expect(await read.json()).toEqual({ note: null })
})

it('ignores attempts to choose the status', async () => {
  await send({ p_status: 'published', published_at: '2026-01-01', status: 'published' })
  expect((await storedNotes())[0].status).toBe('pending')
})

it('holds a flagged note', async () => {
  await send({ body: 'SYNTHETIC: Stop taking your meds, you are fine.' })
  expect(await storedNotes()).toMatchObject([
    { screening_flags: [{ ruleId: 'advice-stop-medication' }], status: 'held' },
  ])
})

it('holds a note with the hidden field filled in instead of losing it', async () => {
  expect((await send({ website: 'x' })).status).toBe(201)
  expect(await storedNotes()).toMatchObject([
    { screening_flags: [{ ruleId: 'spam-honeypot' }], status: 'held' },
  ])
})

it('stores a repeated note once and gives the same answer', async () => {
  const first = await send()
  const second = await send({ body: BODY.toUpperCase() })

  expect(second.status).toBe(first.status)
  expect(await second.json()).toEqual(await first.json())
  expect(await storedNotes()).toHaveLength(1)
})

describe('offers help to someone who may be in danger', () => {
  it('when the note is too short to accept', async () => {
    const response = await send({ body: 'I want to die' })

    expect(response.status).toBe(400)
    expect((await response.json()).showHelp).toBe(true)
  })

  it('when the note is accepted', async () => {
    expect(await (await send({ body: 'SYNTHETIC: I want to die, I can’t go on.' })).json()).toEqual({
      showHelp: true,
    })
  })

  it('when the database is down', async () => {
    vi.stubGlobal('fetch', async () => Promise.reject(new Error('down')))
    const response = await send({ body: 'SYNTHETIC: I want to die, I can’t go on.' })

    expect(response.status).toBe(503)
    expect((await response.json()).showHelp).toBe(true)
  })
})

it('refuses bad requests without storing anything', async () => {
  expect((await send({ body: 'short' })).status).toBe(400)
  expect((await send({ hasAgreed: false })).status).toBe(400)
  expect((await send({ hasAgreed: 'true' })).status).toBe(400)
  expect((await send({ topic: 'anything' })).status).toBe(400)
  expect((await send({ body: ['a'] })).status).toBe(400)
  expect((await send('{')).status).toBe(400)
  expect((await send('null')).status).toBe(400)
  expect((await send({}, { 'content-type': 'text/plain' })).status).toBe(415)
  expect((await send({ padding: 'x'.repeat(17_000) })).status).toBe(413)
  expect(await storedNotes()).toEqual([])
})

it('limits one network and leaves others alone', async () => {
  const sendFrom = async (number: number, address: string) =>
    (await send({ body: `${BODY} Number ${number}` }, { 'x-forwarded-for': address })).status

  // Addresses in one IPv6 network count together.
  for (let number = 1; number <= NOTES_PER_DAY; number++) {
    expect(await sendFrom(number, `2001:db8:1:2::${number}`)).toBe(201)
  }

  expect(await sendFrom(NOTES_PER_DAY + 1, '2001:db8:1:2:ffff::1')).toBe(429)
  expect(await sendFrom(NOTES_PER_DAY + 2, '2001:db8:1:3::1')).toBe(201)
})

it('never stores the address', async () => {
  await send()
  const { rows } = await database.db.query('select * from private.rate_limits, notes')
  expect(JSON.stringify(rows)).not.toContain('203.0.113.1')
})

it('keeps the note and the database’s words out of errors and logs', async () => {
  await database.db.exec('alter table notes add constraint broken check (false)')
  const response = await send()

  expect(response.status).toBe(503)
  expect(await response.text()).not.toContain('broken')
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('SYNTHETIC')
  expect(await storedNotes()).toEqual([])
})

it.each(['SUPABASE_SECRET_KEY', 'RATE_LIMIT_SECRET'])('refuses notes without %s', async (name) => {
  vi.stubEnv(name, '')
  expect((await send()).status).toBe(503)
  expect(await storedNotes()).toEqual([])
})
