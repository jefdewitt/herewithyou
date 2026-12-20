import 'server-only'

import { createServerOnlyClient } from './createServerOnlyClient'

/**
 * Uses the secret key, which the database only allows to submit notes and reports. It can't read
 * the queue or publish anything, but it can manage Supabase accounts, so it must never leave the
 * server.
 */
export function createIntakeClient() {
  return createServerOnlyClient({
    key: process.env.SUPABASE_SECRET_KEY,
    url: process.env.SUPABASE_URL,
  })
}
