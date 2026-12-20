'use client'

import { signIn } from '@/admin/actions'
import React, { useActionState } from 'react'

export function SignInForm() {
  const [{ error }, action, isPending] = useActionState(signIn, {})

  return (
    <form action={action} className="hwy-admin-form">
      <label className="hwy-form__label" htmlFor="email">
        Email
      </label>
      <input autoComplete="username" className="hwy-input" id="email" name="email" required type="email" />
      <label className="hwy-form__label" htmlFor="password">
        Password
      </label>
      <input
        autoComplete="current-password"
        className="hwy-input"
        id="password"
        name="password"
        required
        type="password"
      />
      {error && (
        <p className="hwy-form__error" role="alert">
          {error}
        </p>
      )}
      <button className="hwy-button hwy-button--primary" disabled={isPending} type="submit">
        Sign in
      </button>
    </form>
  )
}
