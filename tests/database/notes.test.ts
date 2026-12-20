import { beforeEach, describe, expect, it } from 'vitest'

import { createTestDatabase, MODERATOR_ID, OTHER_USER_ID } from './testDatabase'

// Every note here is synthetic. None of this text is ever published.
const NOTE = 'SYNTHETIC TEST NOTE: keep going, one hour at a time.'
const RISKY_NOTE = 'SYNTHETIC TEST NOTE: stands in for something high risk.'
const HIGH_RISK = [{ severity: 'high_risk' }]

let test: Awaited<ReturnType<typeof createTestDatabase>>

const asVisitor = <Row>(sql: string, params?: unknown[]) => test.queryAs<Row>('anon', sql, params)
const asServer = <Row>(sql: string, params?: unknown[]) =>
  test.queryAs<Row>('service_role', sql, params)
const asModerator = <Row>(sql: string, params?: unknown[]) =>
  test.queryAs<Row>('authenticated', sql, params, { aal: 'aal2', sub: MODERATOR_ID })

async function submit({
  body = NOTE,
  clientHash = 'a',
  flags = [] as unknown[],
  hourlyLimit = 100,
  siteLimit = 100,
  status = 'pending' as null | string,
} = {}) {
  const [row] = await asServer<{ result: string }>(
    `select submit_note($1, null, 'sobriety', $2, $3::jsonb, $4, $5, 100, $6) as result`,
    [body, status, JSON.stringify(flags), clientHash, hourlyLimit, siteLimit],
  )

  return row.result
}

const report = async (noteId: string) =>
  (
    await asServer<{ result: string }>(
      `select submit_report($1, 'spam', null, 'a', 100, 100) as result`,
      [noteId],
    )
  )[0].result

const moderate = (noteId: string, action: string, reason: null | string = null) =>
  asModerator('select moderate_note($1, $2, $3)', [noteId, action, reason])

const findNote = async (body = NOTE) =>
  (
    await test.db.query<{ id: string; status: string }>(
      'select id, status from notes where body = $1',
      [body],
    )
  ).rows[0]

beforeEach(async () => {
  test = await createTestDatabase()
})

describe('visitors', () => {
  it('cannot see a note in any unpublished status', async () => {
    await submit()

    for (const status of ['pending', 'held', 'rejected', 'withdrawn']) {
      await test.db.query('update notes set status = $1', [status])
      expect(await asVisitor('select id from notes')).toEqual([])
      expect(await asVisitor('select * from random_published_note()')).toEqual([])
      expect(await asVisitor('select * from published_categories()')).toEqual([])
    }
  })

  it('get four fields of a published note and nothing else', async () => {
    await submit()
    const { id } = await findNote()
    await moderate(id, 'publish')

    expect(await asVisitor('select * from random_published_note()')).toEqual([
      { author_context: null, body: NOTE, category: 'sobriety', id },
    ])
    expect(await asVisitor('select * from published_categories()')).toEqual([
      { category: 'sobriety' },
    ])
    expect(await asVisitor(`select * from random_published_note('grief')`)).toEqual([])
    expect(
      await asVisitor('select * from random_published_note(null, array[$1]::uuid[])', [id]),
    ).toEqual([])
  })

  it.each([
    'select * from notes',
    'select status from notes',
    'select screening_flags from notes',
    'select moderation_reason from notes',
    'select * from moderation_events',
    'select * from note_reports',
    'select * from private.rate_limits',
    `insert into notes (body, category) values ('${NOTE}', 'grief')`,
    `update notes set status = 'published'`,
    'delete from notes',
    `select submit_note('${NOTE}', null, 'grief', 'pending', '[]', 'a', 9, 9, 9)`,
    `select submit_report('${MODERATOR_ID}', 'spam', null, 'a', 9, 9)`,
    `select moderate_note('${MODERATOR_ID}', 'publish')`,
    `select resolve_report('${MODERATOR_ID}')`,
    'select delete_expired_records()',
    'select private.is_moderator()',
  ])('are refused: %s', async (sql) => {
    await expect(asVisitor(sql)).rejects.toThrow('permission denied')
  })
})

describe('the server key', () => {
  it.each([
    'select * from notes',
    `insert into notes (body, category) values ('${NOTE}', 'grief')`,
    `update notes set status = 'published'`,
    'select * from moderation_events',
    'select * from note_reports',
    `select moderate_note('${MODERATOR_ID}', 'publish')`,
  ])('is refused: %s', async (sql) => {
    await expect(asServer(sql)).rejects.toThrow('permission denied')
  })

  it('can only submit notes as pending or held', async () => {
    for (const status of ['published', 'rejected', 'withdrawn', null]) {
      await expect(submit({ status })).rejects.toThrow('must be pending or held')
    }

    expect(await submit({ status: 'held' })).toBe('stored')
  })

  it('cannot store a note that is too short or too long', async () => {
    await expect(submit({ body: 'too short' })).rejects.toThrow('check constraint')
    await expect(submit({ body: 'x'.repeat(2001) })).rejects.toThrow('check constraint')
  })

  it('stores a repeated note once', async () => {
    expect(await submit()).toBe('stored')
    expect(await submit({ body: `  ${NOTE.toUpperCase()}!! ` })).toBe('duplicate')
  })

  it('limits each client and the whole site', async () => {
    const send = (number: number, options: { clientHash?: string; siteLimit?: number }) =>
      submit({ body: `${NOTE} Number ${number}`, hourlyLimit: 2, ...options })

    expect(await send(1, {})).toBe('stored')
    expect(await send(2, {})).toBe('stored')
    expect(await send(3, {})).toBe('rate_limited')
    expect(await send(4, { clientHash: 'b' })).toBe('stored')
    expect(await send(5, { clientHash: 'c', siteLimit: 3 })).toBe('rate_limited')
  })

  it('can report published notes only, without revealing that others exist', async () => {
    await submit()
    const { id } = await findNote()
    expect(await report(id)).toBe('not_found')
    await moderate(id, 'publish')
    expect(await report(id)).toBe('stored')
  })
})

describe('signed-in accounts', () => {
  it.each([
    ['without the moderator role', { aal: 'aal2', sub: OTHER_USER_ID }],
    ['without a second factor', { aal: 'aal1', sub: MODERATOR_ID }],
  ] as const)('%s can do nothing', async (_, claims) => {
    await submit()
    const { id } = await findNote()
    const run = (sql: string) => test.queryAs('authenticated', sql, [], claims)

    expect(await run('select * from notes')).toEqual([])
    await expect(run(`select moderate_note('${id}', 'publish')`)).rejects.toThrow('Not allowed')
    await expect(run('select delete_expired_records()')).rejects.toThrow('Not allowed')
    await expect(run(`update notes set status = 'published'`)).rejects.toThrow('permission denied')
  })

  it('lose access as soon as the moderator role is removed', async () => {
    await submit()
    expect(await asModerator('select id from notes')).toHaveLength(1)
    await test.db.query(`update auth.users set raw_app_meta_data = '{}'`)
    expect(await asModerator('select id from notes')).toEqual([])
  })
})

describe('moderators', () => {
  it('cannot change a note without leaving a record', async () => {
    await expect(asModerator(`update notes set status = 'published'`)).rejects.toThrow(
      'permission denied',
    )
  })

  it('keep the old status if the record cannot be written', async () => {
    await submit()
    const { id } = await findNote()
    await test.db.exec('alter table moderation_events add constraint broken check (false)')

    await expect(moderate(id, 'publish')).rejects.toThrow('broken')
    expect((await findNote()).status).toBe('pending')
  })

  it('withdraw a published note immediately, and only return it to review', async () => {
    await submit()
    const { id } = await findNote()
    await moderate(id, 'publish')
    expect(await asVisitor('select id from notes')).toHaveLength(1)

    await moderate(id, 'withdraw', 'Reported')
    expect(await asVisitor('select id from notes')).toEqual([])
    await expect(moderate(id, 'publish')).rejects.toThrow('Cannot publish')

    await moderate(id, 'hold')
    expect((await findNote()).status).toBe('held')
    expect(
      await asModerator('select action, reviewer_id from moderation_events order by created_at'),
    ).toEqual(
      ['publish', 'withdraw', 'hold'].map((action) => ({ action, reviewer_id: MODERATOR_ID })),
    )
  })

  it('must give a reason to publish a high-risk note', async () => {
    await submit({ body: RISKY_NOTE, flags: HIGH_RISK, status: 'held' })
    const { id } = await findNote(RISKY_NOTE)

    await expect(moderate(id, 'publish', '  ')).rejects.toThrow('needs a reason')
    await moderate(id, 'publish', 'Describes the past, not the present')
    expect((await findNote(RISKY_NOTE)).status).toBe('published')
  })

  it('cannot use an unknown action', async () => {
    await submit()
    const { id } = await findNote()
    await expect(moderate(id, 'approve')).rejects.toThrow('Cannot approve')
  })

  it('resolve a report once', async () => {
    await submit()
    const { id } = await findNote()
    await moderate(id, 'publish')
    await report(id)
    const [{ id: reportId }] = await asModerator<{ id: string }>('select id from note_reports')

    await asModerator('select resolve_report($1)', [reportId])
    await expect(asModerator('select resolve_report($1)', [reportId])).rejects.toThrow(
      'already resolved',
    )
  })

  it('clear out old rejected notes but keep the record of the decision', async () => {
    await submit()
    await submit({ body: RISKY_NOTE })
    await moderate((await findNote()).id, 'reject')
    await moderate((await findNote(RISKY_NOTE)).id, 'reject')
    await test.db.query(
      `update notes set reviewed_at = now() - interval '91 days' where body = $1`,
      [NOTE],
    )
    await asModerator('select delete_expired_records()')

    expect(await findNote()).toBeUndefined()
    expect(await findNote(RISKY_NOTE)).toBeDefined()
    expect(await asModerator('select id from moderation_events')).toHaveLength(2)
  })
})
