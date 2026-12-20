'use server'

import { createAdminClient, isSupabaseSetUp } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { hasModeratorRole, requireModerator, requirePassword } from './requireModerator'

// Each of these can be called directly by anyone, so each one checks who's asking.

export type ActionState = { error?: string }
export type SetUpState = ActionState & { qrCode?: string; secret?: string }

const uuidPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i
const noteActions = ['publish', 'hold', 'reject', 'withdraw']

export async function signIn(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = formData.get('email')
  const password = formData.get('password')

  if (!isSupabaseSetUp() || typeof email !== 'string' || typeof password !== 'string') {
    return { error: 'Sign-in isn’t available right now.' }
  }

  const supabase = await createAdminClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !hasModeratorRole(data.user)) {
    if (data.user) {
      await supabase.auth.signOut()
    }

    // The same answer either way, so it doesn't reveal which accounts exist.
    return { error: 'That didn’t work. Check your email and password, then try again.' }
  }

  redirect('/admin/mfa')
}

export async function signOut(): Promise<void> {
  if (isSupabaseSetUp()) {
    await (await createAdminClient()).auth.signOut()
  }

  redirect('/admin/login')
}

/** First sign-in only: links an authenticator app to the account. */
export async function startMfaSetUp(): Promise<SetUpState> {
  const { supabase } = await requirePassword()
  const { data: factors } = await supabase.auth.mfa.listFactors()

  if (!factors || factors.all.some(({ status }) => status === 'verified')) {
    return { error: 'An authenticator app is already set up. Reload this page to use it.' }
  }

  // Left over from an attempt that wasn't finished.
  for (const { id } of factors.all) {
    await supabase.auth.mfa.unenroll({ factorId: id })
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Here With You',
  })

  return error
    ? { error: 'Couldn’t start set-up. Please try again.' }
    : { qrCode: data.totp.qr_code, secret: data.totp.secret }
}

export async function verifyMfa(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requirePassword()
  const code = String(formData.get('code') ?? '').replace(/\s/g, '')
  const { data: factors } = await supabase.auth.mfa.listFactors()
  const apps = factors?.all.filter(({ factor_type }) => factor_type === 'totp') ?? []
  // The app is looked up here, not taken from the form.
  const app = apps.find(({ status }) => status === 'verified') ?? apps[0]

  if (!app || !/^\d{6}$/.test(code)) {
    return { error: 'Enter the 6-digit code from your authenticator app.' }
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({ code, factorId: app.id })

  if (error) {
    return { error: 'That code didn’t work. Codes change every 30 seconds, so try the next one.' }
  }

  redirect('/admin/moderation')
}

export async function moderateNote(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireModerator()
  const action = String(formData.get('action'))
  const noteId = String(formData.get('noteId'))

  if (!noteActions.includes(action) || !uuidPattern.test(noteId)) {
    return { error: 'Something was missing. Reload the page and try again.' }
  }

  const { error } = await supabase.rpc('moderate_note', {
    p_action: action,
    p_note_id: noteId,
    p_reason: String(formData.get('reason') ?? ''),
  })

  return finish(error)
}

export async function resolveReport(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireModerator()
  const reportId = String(formData.get('reportId'))

  if (!uuidPattern.test(reportId)) {
    return { error: 'Something was missing. Reload the page and try again.' }
  }

  const { error } = await supabase.rpc('resolve_report', {
    p_reason: String(formData.get('reason') ?? ''),
    p_report_id: reportId,
  })

  return finish(error)
}

function finish(error: null | { code: string; message: string }): ActionState {
  if (error) {
    console.error(`A moderation action failed (${error.code})`)

    return {
      // P0001 is a message written in our own database functions, such as "Cannot publish a note
      // that is rejected", which happens if it was changed in another tab.
      error: `Nothing was changed. ${
        error.code === 'P0001' ? `${error.message}. Reload the page.` : 'Please try again.'
      }`,
    }
  }

  revalidatePath('/admin/moderation')

  return {}
}
