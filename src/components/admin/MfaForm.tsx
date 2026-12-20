'use client'

import { startMfaSetUp, verifyMfa } from '@/admin/actions'
import React, { useActionState } from 'react'

export function MfaForm({ isSetUp }: { isSetUp: boolean }) {
  const [setUp, startSetUp, isStarting] = useActionState(startMfaSetUp, {})
  const [{ error }, verify, isVerifying] = useActionState(verifyMfa, {})

  if (!isSetUp && !setUp.qrCode) {
    return (
      <form action={startSetUp} className="hwy-admin-form">
        <p>
          Moderators need a password and a code from an authenticator app, such as 1Password, Google
          Authenticator or Apple Passwords. You only set this up once.
        </p>
        {setUp.error && (
          <p className="hwy-form__error" role="alert">
            {setUp.error}
          </p>
        )}
        <button className="hwy-button hwy-button--primary" disabled={isStarting} type="submit">
          Set up an authenticator app
        </button>
      </form>
    )
  }

  return (
    <form action={verify} className="hwy-admin-form">
      {setUp.qrCode && (
        <>
          <p>Scan this with your authenticator app, then enter the code it shows.</p>
          {/* Made on the spot by Supabase, so there's nothing for next/image to optimize. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="QR code for your authenticator app"
            className="hwy-admin__qr-code"
            height={200}
            src={setUp.qrCode}
            width={200}
          />
          <p>
            Can’t scan it? Enter this key instead: <code>{setUp.secret}</code>
          </p>
        </>
      )}
      <label className="hwy-form__label" htmlFor="code">
        6-digit code
      </label>
      <input
        autoComplete="one-time-code"
        className="hwy-input"
        id="code"
        inputMode="numeric"
        maxLength={7}
        name="code"
        required
      />
      {error && (
        <p className="hwy-form__error" role="alert">
          {error}
        </p>
      )}
      <button className="hwy-button hwy-button--primary" disabled={isVerifying} type="submit">
        Continue
      </button>
    </form>
  )
}
