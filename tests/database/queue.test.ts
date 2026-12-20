import { beforeEach, expect, it } from 'vitest'

import { createTestDatabase, MODERATOR_ID, OTHER_USER_ID } from './testDatabase'

let test: Awaited<ReturnType<typeof createTestDatabase>>

const asModerator = <Row>(sql: string) =>
  test.queryAs<Row>('authenticated', sql, [], { aal: 'aal2', sub: MODERATOR_ID })
const list = async (view: string, limit = 20, offset = 0) =>
  (
    await asModerator<{ body: string; total: number }>(
      `select * from moderation_notes('${view}', ${limit}, ${offset})`,
    )
  ).map(({ body }) => body.replace('SYNTHETIC TEST NOTE, stands for: ', ''))

beforeEach(async () => {
  test = await createTestDatabase()
  await test.db.exec(`
    insert into notes (body, category, status, created_at, reviewed_at, published_at, screening_flags)
    select 'SYNTHETIC TEST NOTE, stands for: ' || name, 'grief', status, now() - age::interval,
      case when status in ('published', 'rejected', 'withdrawn') then now() end,
      case when status = 'published' then now() end, flags::jsonb
    from (values
      ('new', 'pending', '1 hour', '[]'),
      ('old', 'pending', '9 days', '[]'),
      ('flagged', 'held', '1 hour', '[{"severity": "review_required"}]'),
      ('risky', 'held', '1 minute', '[{"severity": "high_risk"}]'),
      ('public', 'published', '9 days', '[]'),
      ('rejected', 'rejected', '9 days', '[]'),
      ('withdrawn', 'withdrawn', '9 days', '[]')
    ) as example (name, status, age, flags);
    insert into note_reports (note_id, reason)
      select id, 'spam' from notes where body like '%public';
    insert into note_reports (note_id, reason, resolved_at)
      select id, 'other', now() from notes where body like '%public';
  `)
})

it('puts the riskiest notes first, then the longest waiting', async () => {
  expect(await list('queue')).toEqual(['risky', 'flagged', 'old', 'new'])
})

it('splits the queue into pages', async () => {
  expect(await list('queue', 3)).toEqual(['risky', 'flagged', 'old'])
  expect(await list('queue', 3, 3)).toEqual(['new'])
  const [row] = await asModerator<{ total: number }>(`select * from moderation_notes('queue', 1, 0)`)
  expect(Number(row.total)).toBe(4)
})

it('keeps each view to its own notes', async () => {
  expect(await list('reports')).toEqual(['public'])
  expect(await list('published')).toEqual(['public'])
  expect((await list('closed')).sort()).toEqual(['rejected', 'withdrawn'])
  expect(await list('anything else')).toEqual([])
})

it('counts and shows unresolved reports only', async () => {
  const [counts] = await asModerator<object>('select * from moderation_counts()')
  expect(Object.values(counts).map(Number)).toEqual([2, 2, 1])
  const [{ reports }] = await asModerator<{ reports: object[] }>(
    `select reports from moderation_notes('reports', 20, 0)`,
  )
  expect(reports).toMatchObject([{ reason: 'spam' }])
})

it('shows nothing to other accounts, and refuses everyone else', async () => {
  const sql = `select * from moderation_notes('queue', 20, 0)`

  expect(
    await test.queryAs('authenticated', sql, [], { aal: 'aal2', sub: OTHER_USER_ID }),
  ).toEqual([])
  expect(
    await test.queryAs('authenticated', sql, [], { aal: 'aal1', sub: MODERATOR_ID }),
  ).toEqual([])
  await expect(test.queryAs('anon', sql)).rejects.toThrow('permission denied')
  await expect(test.queryAs('service_role', sql)).rejects.toThrow('permission denied')
  await expect(test.queryAs('anon', 'select * from moderation_counts()')).rejects.toThrow(
    'permission denied',
  )
})
