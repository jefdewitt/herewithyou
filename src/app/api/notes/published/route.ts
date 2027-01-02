import type { NextRequest } from 'next/server'

import { MAX_POCKET_NOTES } from '@/notes/limits'
import { getPublishedNotesByIds } from '@/notes/publishedNotes'

const headers = { 'Cache-Control': 'no-store' }
const uuidPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

/**
 * The published notes among `?ids=<id>,<id>`, for a reader's pocket. Notes that were taken down
 * are left out. Never cached, so a withdrawn note disappears at once.
 */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get('ids') ?? '').split(',').filter(Boolean)

  if (ids.length === 0 || ids.length > MAX_POCKET_NOTES || !ids.every((id) => uuidPattern.test(id))) {
    return Response.json({ error: 'Invalid id list' }, { headers, status: 400 })
  }

  try {
    return Response.json({ notes: await getPublishedNotesByIds(ids) }, { headers })
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Reading notes failed')

    return Response.json({ error: 'Notes are unavailable right now' }, { headers, status: 503 })
  }
}
