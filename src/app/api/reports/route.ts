import { getClientHash } from '@/lib/getClientHash'
import { readLimitedText } from '@/lib/readLimitedText'
import { MAX_REQUEST_BYTES, REPORT_DETAILS_MAX_LENGTH } from '@/notes/limits'
import { isReportReason } from '@/notes/reports'
import { submitReport } from '@/notes/submitReport'
import { cleanText, countCharacters } from '@/notes/validateSubmission'

const headers = { 'Cache-Control': 'no-store' }
const uuidPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

/**
 * Reports a published note: `{ noteId, reason, details? }`. A report never changes the note by
 * itself: it puts it in front of the moderator.
 */
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return respond({ error: 'Expected JSON', status: 415 })
  }

  const text = await readLimitedText({ maxBytes: MAX_REQUEST_BYTES, request })

  if (text === null) {
    return respond({ error: 'That’s too long to send.', status: 413 })
  }

  let input: Record<string, unknown> | null = null

  try {
    const value: unknown = JSON.parse(text)
    input = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null
  } catch {
    // Handled below.
  }

  const details = typeof input?.details === 'string' ? cleanText(input.details) : ''

  if (
    !input ||
    typeof input.noteId !== 'string' ||
    !uuidPattern.test(input.noteId) ||
    !isReportReason(input.reason) ||
    (input.details !== undefined && typeof input.details !== 'string')
  ) {
    return respond({ error: 'Something was missing. Please try again.', status: 400 })
  }

  if (countCharacters(details) > REPORT_DETAILS_MAX_LENGTH) {
    return respond({
      error: `Please keep the details under ${REPORT_DETAILS_MAX_LENGTH} characters.`,
      status: 400,
    })
  }

  try {
    const result = await submitReport({
      clientHash: getClientHash({ headers: request.headers }),
      details: details || null,
      noteId: input.noteId,
      reason: input.reason,
    })

    if (result === 'rate_limited') {
      return respond({
        error: 'We can’t take more reports from here right now. Please try again later.',
        status: 429,
      })
    }

    // A note that's already down gets the same thanks: the reader's job is done either way.
    return respond({ status: 201 })
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Reporting a note failed')

    return respond({
      error: 'Your report couldn’t be sent just now. Please try again later.',
      status: 503,
    })
  }
}

function respond({ status, ...rest }: { error?: string; status: number }) {
  return Response.json(rest, { headers, status })
}
