import { signOut } from '@/admin/actions'
import { requirePassword } from '@/admin/requireModerator'
import { MfaForm } from '@/components/admin/MfaForm'
import { redirect } from 'next/navigation'
import React from 'react'

export default async function MfaPage() {
  const { supabase, user } = await requirePassword()
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()

  if (data?.currentLevel === 'aal2') {
    redirect('/admin/moderation')
  }

  const isSetUp = user.factors?.some(({ status }) => status === 'verified') ?? false

  return (
    <section>
      <h1 className="hwy-heading">{isSetUp ? 'Enter your code' : 'Set up a second step'}</h1>
      <MfaForm isSetUp={isSetUp} />
      <form action={signOut}>
        <button className="hwy-text-button" type="submit">
          Sign out
        </button>
      </form>
    </section>
  )
}
