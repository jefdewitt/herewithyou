import 'server-only'

import type { CookieMethodsServer, CookieOptionsWithName } from '@supabase/ssr'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'hwy-admin'

const cookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  name: SESSION_COOKIE,
  // Never sent with public pages.
  path: '/admin',
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
}

export function isSupabaseSetUp(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY)
}

/** Acts as whoever is signed in, with only the permissions the database gives them. */
export function createSessionClient({ cookieMethods }: { cookieMethods: CookieMethodsServer }) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  const url = process.env.SUPABASE_URL

  if (!url || !key) {
    throw new Error('Supabase is not set up. See .env.example')
  }

  return createServerClient(url, key, { cookieOptions, cookies: cookieMethods })
}

/** For pages and Server Actions under `/admin`. */
export async function createAdminClient() {
  const cookieStore = await cookies()

  return createSessionClient({
    cookieMethods: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, options, value } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Pages can't set cookies. src/proxy.ts has already refreshed the session by then.
        }
      },
    },
  })
}
