import 'server-only'

import { createClient } from '@supabase/supabase-js'

const REQUEST_TIMEOUT_MS = 5000

export function createServerOnlyClient({ key, url }: { key?: string; url?: string }) {
  if (!url || !key) {
    throw new Error('Supabase is not set up. See .env.example')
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
