import { moderateNote, resolveReport, signIn, startMfaSetUp, verifyMfa } from '@/admin/actions'
import { getModerationPage } from '@/admin/moderationNotes'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Server Actions can be called by anyone who knows how, so these call them directly.

const NOTE_ID = '00000000-0000-4000-8000-0000000000aa'

let cookieOptions: { secure?: boolean } | undefined
const { cookieJar } = vi.hoisted(() => ({ cookieJar: new Map<string, string>() }))

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-proto': 'https' }),
  cookies: async () => ({
    getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string, options: { secure?: boolean }) => {
      cookieOptions = options
      cookieJar.set(name, value)
    },
  }),
}))
vi.mock('next/server', () => ({ connection: async () => {} }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`)
  },
}))

/** Calls to the database. Must stay empty whenever someone is turned away. */
let databaseCalls: { body: unknown; name: string }[]
let account: { app_metadata: object; factors?: object[]; id: string } | null
let databaseAnswer: () => Response
/** What Supabase answers to a password. `null` means it's refused. */
let sessionResponse: null | object

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

function signInAs({ aal, role }: { aal: string; role?: string }) {
  account = { app_metadata: { role }, factors: [], id: NOTE_ID }
  const expires_at = Math.floor(Date.now() / 1000) + 3600
  const access_token = `${encode({ alg: 'HS256' })}.${encode({ aal, exp: expires_at, sub: NOTE_ID })}.${encode({})}`
  cookieJar.set(
    'hwy-admin',
    `base64-${encode({ access_token, expires_at, expires_in: 3600, refresh_token: 'x', token_type: 'bearer', user: account })}`,
  )
}

const form = (fields: Record<string, string>) => {
  const data = new FormData()
  Object.entries(fields).forEach(([name, value]) => data.set(name, value))
  return data
}

const publish = () => moderateNote({}, form({ action: 'publish', noteId: NOTE_ID }))

beforeEach(() => {
  cookieJar.clear()
  databaseCalls = []
  account = null
  databaseAnswer = () => new Response(null, { status: 204 })
  sessionResponse = null
  vi.stubEnv('SUPABASE_URL', 'http://database.test')
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (input: Request | string | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)

    if (url.includes('/auth/v1/user')) {
      return account
        ? Response.json(account)
        : Response.json({ code: 'bad_jwt', msg: 'invalid' }, { status: 403 })
    }

    if (url.includes('/auth/v1/token') && sessionResponse) {
      return Response.json(sessionResponse)
    }

    if (url.includes('/rest/v1/rpc/')) {
      databaseCalls.push({ body: JSON.parse(String(init?.body)), name: url.split('/rpc/')[1] })
      return databaseAnswer()
    }

    return Response.json({ code: 'invalid_credentials', msg: 'no' }, { status: 400 })
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const protectedCalls: [string, () => Promise<unknown>][] = [
  ['publish a note', publish],
  ['resolve a report', () => resolveReport({}, form({ reportId: NOTE_ID }))],
  ['read the queue', () => getModerationPage({ page: 1, view: 'queue' })],
]

describe.each(protectedCalls)('%s', (_, call) => {
  it('is refused when signed out', async () => {
    await expect(call()).rejects.toThrow('redirect /admin/login')
    expect(databaseCalls).toEqual([])
  })

  it('is refused with a forged cookie', async () => {
    signInAs({ aal: 'aal2', role: 'moderator' })
    account = null
    await expect(call()).rejects.toThrow('redirect /admin/login')
    expect(databaseCalls).toEqual([])
  })

  it('is refused without the moderator role', async () => {
    signInAs({ aal: 'aal2' })
    await expect(call()).rejects.toThrow('redirect /admin/login')
    expect(databaseCalls).toEqual([])
  })

  it('is refused without a second factor', async () => {
    signInAs({ aal: 'aal1', role: 'moderator' })
    await expect(call()).rejects.toThrow('redirect /admin/mfa')
    expect(databaseCalls).toEqual([])
  })
})

it.each([
  ['set-up', startMfaSetUp],
  ['checking a code', () => verifyMfa({}, form({ code: '123456' }))],
])('second-factor %s needs a password first', async (_, call) => {
  await expect(call()).rejects.toThrow('redirect /admin/login')
})

it('passes a moderator’s decision to the database', async () => {
  signInAs({ aal: 'aal2', role: 'moderator' })
  expect(await publish()).toEqual({})
  expect(databaseCalls).toEqual([
    { body: { p_action: 'publish', p_note_id: NOTE_ID, p_reason: '' }, name: 'moderate_note' },
  ])
})

it('refuses made-up actions and ids', async () => {
  signInAs({ aal: 'aal2', role: 'moderator' })
  expect((await moderateNote({}, form({ action: 'delete', noteId: NOTE_ID }))).error).toBeTruthy()
  expect((await moderateNote({}, form({ action: 'publish', noteId: '1' }))).error).toBeTruthy()
  expect(databaseCalls).toEqual([])
})

it('says so when nothing was changed, and explains only our own errors', async () => {
  signInAs({ aal: 'aal2', role: 'moderator' })
  databaseAnswer = () =>
    Response.json({ code: 'P0001', message: 'Cannot publish a note that is rejected' }, { status: 400 })
  expect((await publish()).error).toContain('Cannot publish a note that is rejected')

  databaseAnswer = () => Response.json({ code: 'XX000', message: 'internal' }, { status: 500 })
  const { error } = await publish()
  expect(error).toContain('Nothing was changed')
  expect(error).not.toContain('internal')
})

it('keeps the session cookie to https on the real site', async () => {
  signInAs({ aal: 'aal1', role: 'moderator' })
  sessionResponse = JSON.parse(
    Buffer.from(cookieJar.get('hwy-admin')!.slice('base64-'.length), 'base64url').toString(),
  )
  cookieJar.clear()

  await expect(signIn({}, form({ email: 'a@example.test', password: 'x' }))).rejects.toThrow(
    'redirect /admin/mfa',
  )
  expect(cookieJar.has('hwy-admin')).toBe(true)
  expect(cookieOptions?.secure).toBe(true)
})

it('gives nothing away when sign-in fails', async () => {
  const { error } = await signIn({}, form({ email: 'a@example.test', password: 'x' }))
  expect(error).toBe('That didn’t work. Check your email and password, then try again.')
})
