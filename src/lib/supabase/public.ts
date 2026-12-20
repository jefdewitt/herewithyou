import 'server-only'

import { createServerOnlyClient } from './createServerOnlyClient'

/** Has a visitor's permissions: it can only read published notes. */
export function createPublicClient() {
  return createServerOnlyClient({
    key: process.env.SUPABASE_PUBLISHABLE_KEY,
    url: process.env.SUPABASE_URL,
  })
}
