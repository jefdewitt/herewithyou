import { SignInForm } from '@/components/admin/SignInForm'
import { isSupabaseSetUp } from '@/lib/supabase/admin'
import { connection } from 'next/server'
import React from 'react'

export default async function LoginPage() {
  await connection()

  return (
    <section>
      <h1 className="hwy-heading">Moderator sign-in</h1>
      {isSupabaseSetUp() ? <SignInForm /> : <p>The database isn’t connected yet.</p>}
    </section>
  )
}
