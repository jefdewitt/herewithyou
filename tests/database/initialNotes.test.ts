import { seedNotes } from '@/notes/seedNotes'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { createTestDatabase } from './testDatabase'

it('loads the original notes word for word, and publishes none of them', async () => {
  const { db, queryAs } = await createTestDatabase()
  const sql = readFileSync(new URL('../../supabase/initial-notes.sql', import.meta.url), 'utf8')
  const getWords = (text: string) => text.split(/\s+/).filter(Boolean).join(' ')

  await db.exec(sql)
  await db.exec(sql)

  const { rows } = await db.query<{ body: string; status: string }>('select * from notes')
  expect(rows.map(({ body }) => getWords(body)).sort()).toEqual(
    seedNotes.map(({ body }) => getWords(body)).sort(),
  )
  expect(rows.every(({ status }) => status === 'pending')).toBe(true)
  expect(await queryAs('anon', 'select id from notes')).toEqual([])
})
