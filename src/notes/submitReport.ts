import 'server-only'

import { createIntakeClient } from '@/lib/supabase/intake'

import type { ReportReason } from './reports'

import { REPORTS_PER_DAY_SITE, REPORTS_PER_HOUR } from './limits'

/** Adds a report to the moderation queue. Throws when it couldn't be stored. */
export async function submitReport({
  clientHash,
  details,
  noteId,
  reason,
}: {
  clientHash: string
  details: null | string
  noteId: string
  reason: ReportReason
}): Promise<'not_found' | 'rate_limited' | 'stored'> {
  const { data, error } = await createIntakeClient().rpc('submit_report', {
    p_client_hash: clientHash,
    p_details: details,
    p_hourly_limit: REPORTS_PER_HOUR,
    p_note_id: noteId,
    p_reason: reason,
    p_site_daily_limit: REPORTS_PER_DAY_SITE,
  })

  if (error) {
    // Only the code: a database message can quote the report.
    throw new Error(`Couldn't store a report (${error.code || 'no response'})`)
  }

  if (data !== 'stored' && data !== 'not_found' && data !== 'rate_limited') {
    throw new Error('Unexpected answer when storing a report')
  }

  return data
}
