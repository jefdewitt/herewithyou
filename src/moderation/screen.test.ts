import { seedNotes } from '@/notes/seedNotes'
import { describe, expect, it, vi } from 'vitest'

import {
  crisisNotes,
  harmfulNotes,
  obscuredNotes,
  plainNotes,
  supportiveNotes,
} from '../../tests/fixtures/notes'
import { rules } from './rules'
import { screenNote } from './screen'

const screen = (body: string, authorContext: null | string = null) =>
  screenNote({ authorContext, body })

describe('supportive notes', () => {
  it.each(supportiveNotes)('is not high risk: %s', (text) => {
    expect(screen(text).flags.filter(({ severity }) => severity === 'high_risk')).toEqual([])
  })

  it.each(plainNotes)('is not held: %s', (text) => {
    expect(screen(text)).toMatchObject({ mayBeInCrisis: false, status: 'pending' })
  })

  it('holds no more than one of the notes already on the site', () => {
    expect(seedNotes.filter(({ body }) => screen(body).status === 'held').length).toBeLessThan(2)
  })
})

describe('harmful notes', () => {
  it.each([...harmfulNotes, ...obscuredNotes])('holds $category: $text', ({ category, text }) => {
    const { flags, status } = screen(text)

    expect(flags.map((flag) => flag.category)).toContain(category)
    expect(status).toBe('held')
  })
})

it.each(crisisNotes)('offers help and holds: %s', (text) => {
  expect(screen(text)).toMatchObject({ mayBeInCrisis: true, status: 'held' })
})

it('explains each flag', () => {
  expect(screen('Stop taking your meds, you will feel like yourself.').flags).toEqual([
    {
      category: 'dangerous_advice',
      field: 'body',
      match: 'stop taking your meds',
      reason: 'May tell the reader to stop prescribed medication.',
      ruleId: 'advice-stop-medication',
      severity: 'high_risk',
    },
  ])
})

it('screens the author context too', () => {
  const { flags, status } = screen('Keep going, one day at a time.', 'dm me on instagram')

  expect(status).toBe('held')
  expect(flags[0]).toMatchObject({ category: 'solicitation', field: 'authorContext' })
})

it('flags repetition and text the rules cannot read', () => {
  expect(screen('great deal '.repeat(20)).flags[0].ruleId).toBe('spam-repetitive')
  expect(screen('Продолжай идти, день за днём.').flags[0].ruleId).toBe('screening-other-script')
})

it('holds the note when a rule breaks, without logging its text', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const broken = { ...rules[0], get pattern(): RegExp { throw new Error('broken rule') } }
  const result = screenNote({ authorContext: null, body: 'private words' }, [broken])

  expect(result).toMatchObject({ flags: [{ ruleId: 'screening-failed' }], status: 'held' })
  expect(JSON.stringify(log.mock.calls)).not.toContain('private words')
  log.mockRestore()
})

it('has unique rule ids', () => {
  expect(new Set(rules.map(({ id }) => id)).size).toBe(rules.length)
})

it('stays fast on the longest awkward input', () => {
  const start = performance.now()

  for (const text of ['a '.repeat(1000), 'you are '.repeat(250), '1 '.repeat(1000), '@'.repeat(2000), 'detox '.repeat(333), 'just have '.repeat(200)]) {
    screen(text)
  }

  expect(performance.now() - start).toBeLessThan(500)
})
