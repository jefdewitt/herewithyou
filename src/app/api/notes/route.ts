import { getClientHash } from '@/lib/getClientHash'
import { readLimitedText } from '@/lib/readLimitedText'
import { createFlag, screenNote } from '@/moderation/screen'
import { MAX_REQUEST_BYTES } from '@/notes/limits'
import { submitNote } from '@/notes/submitNote'
import { validateSubmission } from '@/notes/validateSubmission'

type Input = {
  authorContext: string
  body: string
  hasAgreed: boolean
  topic: string
  /** The honeypot: hidden from people, so only a bot or an over-eager autofill completes it. */
  website: string
}

/**
 * Puts a note in the private review queue. Nothing sent here is ever published by it.
 *
 * Every answer has `showHelp`, which is true when the writer may be in danger. It's there even when
 * the note is refused: "I want to die" is too short to be a note, but not to be taken seriously.
 */
export async function POST(request: Request) {
  // Other sites can't send this type without permission, which keeps their forms out.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return respond({ error: 'Expected JSON', status: 415 })
  }

  const text = await readLimitedText({ maxBytes: MAX_REQUEST_BYTES, request })

  if (text === null) {
    return respond({ error: 'That’s too long to send.', status: 413 })
  }

  const input = parseInput(text)

  if (!input) {
    return respond({ error: 'Something was missing. Please try again.', status: 400 })
  }

  const screening = screenNote({ authorContext: input.authorContext, body: input.body })
  const showHelp = screening.mayBeInCrisis
  const validation = validateSubmission(input)

  if (!validation.isValid) {
    return respond({ errors: validation.errors, showHelp, status: 400 })
  }

  if (!input.hasAgreed) {
    return respond({
      error: 'Please confirm that your note may be shown publicly.',
      showHelp,
      status: 400,
    })
  }

  if (input.website) {
    // Held, not dropped: browsers sometimes fill this in for real people.
    screening.status = 'held'
    screening.flags.push(
      createFlag({
        category: 'spam',
        id: 'spam-honeypot',
        reason: 'A hidden field was filled in. Usually a bot, sometimes autofill.',
      }),
    )
  }

  try {
    const result = await submitNote({
      clientHash: getClientHash({ headers: request.headers }),
      screening,
      submission: validation.submission,
    })

    if (result === 'rate_limited') {
      return respond({
        error: 'We can’t take any more notes today. Thank you for wanting to. Please come back tomorrow.',
        showHelp,
        status: 429,
      })
    }

    // A duplicate gets the same answer, so nobody can check what's already in the queue.
    return respond({ showHelp, status: 201 })
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Submitting a note failed')

    return respond({
      error: 'Your note couldn’t be saved just now. Please keep a copy and try again later.',
      showHelp,
      status: 503,
    })
  }
}

function respond({
  showHelp = false,
  status,
  ...rest
}: {
  error?: string
  errors?: object
  showHelp?: boolean
  status: number
}) {
  return Response.json({ ...rest, showHelp }, { headers: { 'Cache-Control': 'no-store' }, status })
}

function parseInput(text: string): Input | null {
  let value: unknown

  try {
    value = JSON.parse(text)
  } catch {
    return null
  }

  if (typeof value !== 'object' || value === null) {
    return null
  }

  const { authorContext = '', body, hasAgreed, topic, website = '' } = value as Record<
    string,
    unknown
  >

  if (
    typeof authorContext !== 'string' ||
    typeof body !== 'string' ||
    typeof topic !== 'string' ||
    typeof website !== 'string'
  ) {
    return null
  }

  return { authorContext, body, hasAgreed: hasAgreed === true, topic, website }
}
