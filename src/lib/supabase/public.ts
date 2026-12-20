import 'server-only'

import { createClient } from '@supabase/supabase-js'

const REQUEST_TIMEOUT_MS = 5000

/** Has a visitor's permissions: it can only read published notes. */
export function createPublicClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set')
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    global: {
      // Never cached, so a withdrawn note is gone from the next read.
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: 'no-store',
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }),
    },
  })
}
