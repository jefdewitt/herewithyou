import type { NextRequest } from 'next/server'

import { getRandomPublishedNote } from '@/notes/publishedNotes'
import { TOPIC_ANYTHING, TOPICS } from '@/topics/config'

/** As many as the browser remembers having shown. */
const MAX_EXCLUDED = 20
const headers = { 'Cache-Control': 'no-store' }
const uuidPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

/**
 * A random published note: `?topic=grief&exclude=<id>,<id>`, both optional.
 * `note` is `null` when nothing matches.
 */
export async function GET(request: NextRequest) {
  const topic = request.nextUrl.searchParams.get('topic') ?? TOPIC_ANYTHING
  const excludeIds = (request.nextUrl.searchParams.get('exclude') ?? '').split(',').filter(Boolean)

  if (topic !== TOPIC_ANYTHING && !Object.hasOwn(TOPICS, topic)) {
    return Response.json({ error: 'Unknown topic' }, { headers, status: 400 })
  }

  if (excludeIds.length > MAX_EXCLUDED || !excludeIds.every((id) => uuidPattern.test(id))) {
    return Response.json({ error: 'Invalid exclude list' }, { headers, status: 400 })
  }

  try {
    const note = await getRandomPublishedNote({
      excludeIds,
      topic: topic === TOPIC_ANYTHING ? null : topic,
    })

    return Response.json({ note }, { headers })
  } catch (error) {
    console.error(error)

    return Response.json({ error: 'Notes are unavailable right now' }, { headers, status: 503 })
  }
}
