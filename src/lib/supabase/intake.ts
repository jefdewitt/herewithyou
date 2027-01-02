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

/** True once every key for taking notes is set. Until then, the site says note-leaving is coming. */
export function isIntakeSetUp(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_PUBLISHABLE_KEY &&
      process.env.SUPABASE_SECRET_KEY &&
      process.env.RATE_LIMIT_SECRET,
  )
}
