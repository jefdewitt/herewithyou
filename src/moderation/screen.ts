import type { Rule, ScreeningFlag, ScreeningResult } from './types'

import { normalizeText, revealObscuredWords } from './normalize'
import { rules as allRules } from './rules'

const MAX_MATCH_LENGTH = 100

/**
 * Sorts a note for review. It can only answer `pending` or `held`, so no result, including no
 * flags at all, leads to publication. If a rule breaks, the note is held.
 */
export function screenNote(
  note: { authorContext: null | string; body: string },
  rules: Rule[] = allRules,
): ScreeningResult {
  let flags: ScreeningFlag[]

  try {
    flags = [
      ...screenField({ field: 'body', rules, text: note.body }),
      ...screenField({ field: 'authorContext', rules, text: note.authorContext ?? '' }),
    ]
  } catch (error) {
    // The message only: the note's text doesn't belong in logs.
    console.error('Screening failed', error instanceof Error ? error.message : '')
    flags = [
      createFlag({
        id: 'screening-failed',
        reason: 'Screening didn’t finish, so nothing has been checked.',
      }),
    ]
  }

  return {
    flags,
    mayBeInCrisis: flags.some(
      ({ category, severity }) => category === 'crisis_disclosure' && severity !== 'informational',
    ),
    status: flags.some(({ severity }) => severity !== 'informational') ? 'held' : 'pending',
  }
}

/** For problems that aren't about particular words. */
export function createFlag({
  category = 'screening',
  field = 'body',
  id,
  reason,
}: {
  category?: ScreeningFlag['category']
  field?: ScreeningFlag['field']
  id: string
  reason: string
}): ScreeningFlag {
  return { category, field, match: '', reason, ruleId: id, severity: 'review_required' }
}

function screenField({
  field,
  rules,
  text,
}: {
  field: ScreeningFlag['field']
  rules: Rule[]
  text: string
}): ScreeningFlag[] {
  const normalizedText = normalizeText(text)
  const readings = [normalizedText, ...revealObscuredWords(normalizedText)]
  const flags: ScreeningFlag[] = []

  for (const { id, pattern, ...rule } of rules) {
    const match = readings.map((reading) => reading.match(pattern)).find(Boolean)

    if (match) {
      flags.push({ ...rule, field, match: match[0].slice(0, MAX_MATCH_LENGTH), ruleId: id })
    }
  }

  if (isRepetitive(normalizedText)) {
    flags.push(
      createFlag({
        category: 'spam',
        field,
        id: 'spam-repetitive',
        reason: 'Repeats the same few words.',
      }),
    )
  }

  if (isMostlyAnotherScript(text)) {
    flags.push(
      createFlag({
        field,
        id: 'screening-other-script',
        reason: 'Not in the Latin alphabet. The rules only understand English.',
      }),
    )
  }

  return flags
}

function isRepetitive(text: string): boolean {
  const words = text.split(' ')

  return words.length >= 20 && new Set(words).size / words.length < 0.25
}

function isMostlyAnotherScript(text: string): boolean {
  const letters = text.match(/\p{L}/gu)?.length ?? 0
  const latinLetters = text.match(/\p{Script=Latin}/gu)?.length ?? 0

  return letters > 0 && latinLetters / letters < 0.7
}
