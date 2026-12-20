import 'server-only'

import type { ScreeningResult } from '@/moderation/types'

import { createIntakeClient } from '@/lib/supabase/intake'

import type { Submission } from './validateSubmission'

import { NOTES_PER_DAY, NOTES_PER_DAY_SITE, NOTES_PER_HOUR } from './limits'

/** Puts a note in the review queue. Throws when it couldn't be stored. */
export async function submitNote({
  clientHash,
  screening,
  submission,
}: {
  clientHash: string
  screening: Pick<ScreeningResult, 'flags' | 'status'>
  submission: Submission
}): Promise<'duplicate' | 'rate_limited' | 'stored'> {
  const { data, error } = await createIntakeClient().rpc('submit_note', {
    p_author_context: submission.authorContext,
    p_body: submission.body,
    p_category: submission.topic,
    p_client_hash: clientHash,
    p_daily_limit: NOTES_PER_DAY,
    p_flags: screening.flags,
    p_hourly_limit: NOTES_PER_HOUR,
    p_site_daily_limit: NOTES_PER_DAY_SITE,
    p_status: screening.status,
  })

  if (error) {
    // Only the code: a database message can quote the note.
    throw new Error(`Couldn't store a note (${error.code || 'no response'})`)
  }

  if (data !== 'stored' && data !== 'duplicate' && data !== 'rate_limited') {
    throw new Error('Unexpected answer when storing a note')
  }

  return data
}
