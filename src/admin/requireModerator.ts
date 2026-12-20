import 'server-only'

import { createAdminClient, isSupabaseSetUp } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'

/** True only for accounts marked by hand in Supabase. People can't change this themselves. */
export function hasModeratorRole(user: { app_metadata: Record<string, unknown> }): boolean {
  return user.app_metadata.role === 'moderator'
}

/** A moderator who has entered a password but maybe not a second factor yet. */
export async function requirePassword() {
  // Otherwise a build without Supabase settings would fix the redirect below for good.
  await connection()

  if (!isSupabaseSetUp()) {
    redirect('/admin/login')
  }

  const supabase = await createAdminClient()
  // Asks Supabase rather than trusting the cookie, so removing someone takes effect at once.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !hasModeratorRole(user)) {
    redirect('/admin/login')
  }

  return { supabase, user }
}

/**
 * Call this first in every admin page and action. The database makes the same checks again, so
 * forgetting it would show an empty page, not private notes.
 */
export async function requireModerator() {
  const { supabase, user } = await requirePassword()
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()

  if (data?.currentLevel !== 'aal2') {
    redirect('/admin/mfa')
  }

  return { supabase, user }
}
