import { TOPIC_OTHER, TOPICS } from '@/topics/config'

import { AUTHOR_CONTEXT_MAX_LENGTH, NOTE_MAX_LENGTH, NOTE_MIN_LENGTH } from './limits'

export type SubmissionErrors = { authorContext?: string; body?: string; topic?: string }

export type Submission = { authorContext: null | string; body: string; topic: string }

const emailPattern = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i
// Bare domains are limited to endings that aren't likely to be a missing space between sentences.
const linkPattern =
  /https?:\/\/|\bwww\.|\b(?:bit\.ly|t\.me|wa\.me|discord\.gg)\b|\b[a-z\d-]+\.(?:com|org|net|biz|xyz|shop|io)\b/i
// Leaves "<3" alone.
const htmlPattern = /<\/?[a-z!][^>]*>|<(?:script|iframe|img|svg)\b|&(?:#\w+|[lg]t);/i
const phonePatterns = [
  // 555-123-4567, (555) 123 4567, +1 555.123.4567
  /(?<!\d)(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}(?!\d)/,
  // 555-1234
  /(?<![\d-])\d{3}-\d{4}(?![\d-])/,
  // +44 7700 900123
  /\+\d[\d\s().-]{7,}\d/,
  // 07700 900123
  /(?<!\d)0\d{3,4}[\s-]?\d{3}[\s-]?\d{3,4}(?!\d)/,
]

/** Tidies line endings and invisible control characters. The words themselves are left alone. */
export function cleanText(text: string): string {
  return (
    text
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
      .trim()
  )
}

/** Counts the way Postgres does, so an emoji is one character in both places. */
export function countCharacters(text: string): number {
  return [...text].length
}

/** Used by the form for quick feedback and by the server, which has the final say. */
export function validateSubmission(input: {
  authorContext: string
  body: string
  topic: string
}): { errors: SubmissionErrors; isValid: false } | { isValid: true; submission: Submission } {
  const body = cleanText(input.body)
  const authorContext = cleanText(input.authorContext).replace(/\s+/g, ' ')
  const errors: SubmissionErrors = {}

  if (countCharacters(body) < NOTE_MIN_LENGTH) {
    errors.body = `A few more words, please — at least ${NOTE_MIN_LENGTH} characters.`
  } else if (countCharacters(body) > NOTE_MAX_LENGTH) {
    errors.body = `Please keep it under ${NOTE_MAX_LENGTH} characters.`
  } else {
    errors.body = findForbiddenContent(body)
  }

  if (countCharacters(authorContext) > AUTHOR_CONTEXT_MAX_LENGTH) {
    errors.authorContext = `Please keep this under ${AUTHOR_CONTEXT_MAX_LENGTH} characters.`
  } else {
    errors.authorContext = findForbiddenContent(authorContext)
  }

  if (input.topic !== TOPIC_OTHER && !Object.hasOwn(TOPICS, input.topic)) {
    errors.topic = 'Please choose a topic.'
  }

  if (errors.body || errors.authorContext || errors.topic) {
    return { errors, isValid: false }
  }

  return {
    isValid: true,
    submission: { authorContext: authorContext || null, body, topic: input.topic },
  }
}

function findForbiddenContent(text: string): string | undefined {
  // Full-width and other lookalike characters count as the plain ones.
  const plainText = text.normalize('NFKC')

  if (emailPattern.test(plainText)) {
    return 'Please leave out email addresses, so everyone stays anonymous.'
  }

  if (linkPattern.test(plainText)) {
    return 'Please leave out links. Just your words is enough.'
  }

  if (phonePatterns.some((pattern) => pattern.test(plainText))) {
    return 'Please leave out phone numbers, so everyone stays anonymous.'
  }

  if (htmlPattern.test(plainText)) {
    return 'Please use plain text, without any code.'
  }

  return undefined
}
