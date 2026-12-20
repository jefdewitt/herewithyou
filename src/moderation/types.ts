export type Severity = 'high_risk' | 'informational' | 'review_required'

export type ScreeningCategory =
  | 'crisis_disclosure'
  | 'dangerous_advice'
  | 'discrimination'
  | 'graphic_content'
  | 'harassment'
  | 'personal_information'
  | 'screening'
  | 'self_harm_encouragement'
  | 'solicitation'
  | 'spam'
  | 'suicide_encouragement'
  | 'threat'

export type Rule = {
  category: ScreeningCategory
  /** Stays the same once used: it's stored with notes. */
  id: string
  /**
   * Tested against normalized text: lowercase, single spaces, and no apostrophes, so "don't" is
   * "dont" and "you're" is "youre".
   */
  pattern: RegExp
  /** Shown to the moderator. */
  reason: string
  severity: Severity
}

/** Stored in `notes.screening_flags`. */
export type ScreeningFlag = Omit<Rule, 'id' | 'pattern'> & {
  field: 'authorContext' | 'body'
  /** What matched, after normalizing. The original text is stored untouched. */
  match: string
  ruleId: string
}

export type ScreeningResult = {
  flags: ScreeningFlag[]
  /** The writer may be in danger now, so show them where to get help. */
  mayBeInCrisis: boolean
  /** Never anything that would publish a note. */
  status: 'held' | 'pending'
}
