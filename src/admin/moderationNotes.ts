import 'server-only'

import type { ScreeningFlag } from '@/moderation/types'

import { requireModerator } from './requireModerator'

export const NOTES_PER_PAGE = 20

export const moderationViews = {
  queue: 'To review',
  reports: 'Reported',
  published: 'Published',
  closed: 'Rejected and withdrawn',
} as const

export type ModerationView = keyof typeof moderationViews

export type NoteStatus = 'held' | 'pending' | 'published' | 'rejected' | 'withdrawn'

export type ModerationNote = {
  authorContext: null | string
  body: string
  category: string
  createdAt: string
  flags: ScreeningFlag[]
  id: string
  moderationReason: null | string
  reports: { createdAt: string; details: null | string; id: string; reason: string }[]
  reviewedAt: null | string
  status: NoteStatus
}

export async function getModerationPage({ page, view }: { page: number; view: ModerationView }) {
  const { supabase } = await requireModerator()

  // Clearing out expired records here means there's no scheduled job to run.
  const { error: cleanUpError } = await supabase.rpc('delete_expired_records')

  if (cleanUpError) {
    console.error(`Couldn't delete expired records (${cleanUpError.code})`)
  }

  const [counts, notes] = await Promise.all([
    supabase.rpc('moderation_counts'),
    supabase.rpc('moderation_notes', {
      p_limit: NOTES_PER_PAGE,
      p_offset: (page - 1) * NOTES_PER_PAGE,
      p_view: view,
    }),
  ])

  if (counts.error || notes.error) {
    throw new Error(`Couldn't load notes (${(counts.error ?? notes.error)?.code})`)
  }

  const rows: Record<string, unknown>[] = notes.data ?? []

  return {
    counts: counts.data[0] as { held: number; pending: number; reports: number },
    notes: rows.map(
      (row) =>
        ({
          authorContext: row.author_context,
          body: row.body,
          category: row.category,
          createdAt: row.created_at,
          flags: row.screening_flags,
          id: row.id,
          moderationReason: row.moderation_reason,
          reports: row.reports,
          reviewedAt: row.reviewed_at,
          status: row.status,
        }) as ModerationNote,
    ),
    total: Number(rows[0]?.total ?? 0),
  }
}
