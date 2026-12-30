import type { NextRequest } from 'next/server'

import { createSessionClient, isSupabaseSetUp } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

/**
 * Keeps a moderator's session fresh, and keeps admin pages out of caches and frames.
 * This isn't the access check: every admin page and action calls `requireModerator`.
 */
export async function proxy(request: NextRequest) {
  // Without a database there is nothing to moderate, so the admin pages don't exist.
  if (!isSupabaseSetUp()) {
    return new NextResponse('Not found', {
      headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
      status: 404,
    })
  }

  let response = NextResponse.next({ request })

  const supabase = createSessionClient({
    isSecure: request.nextUrl.protocol === 'https:',
    cookieMethods: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value)
        }

        response = NextResponse.next({ request })

        for (const { name, options, value } of cookiesToSet) {
          response.cookies.set(name, value, options)
        }
      },
    },
  })

  await supabase.auth.getUser()

  response.headers.set('Cache-Control', 'private, no-store')
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'")
  response.headers.set('Referrer-Policy', 'no-referrer')
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')

  return response
}

export const config = { matcher: '/admin/:path*' }
