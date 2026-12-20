'use client'

import { resolveReport } from '@/admin/actions'
import React, { useActionState, useState } from 'react'

export function ResolveReport({ reportId }: { reportId: string }) {
  const [isConfirming, setIsConfirming] = useState(false)
  const [{ error }, action, isPending] = useActionState(resolveReport, {})

  if (!isConfirming) {
    return (
      <button className="hwy-text-button" onClick={() => setIsConfirming(true)} type="button">
        Mark as resolved
      </button>
    )
  }

  return (
    <form action={action} className="hwy-admin-note__actions">
      <input name="reportId" type="hidden" value={reportId} />
      <p>Done with this report? The note itself doesn’t change.</p>
      {error && (
        <p className="hwy-form__error" role="alert">
          {error}
        </p>
      )}
      <button autoFocus className="hwy-topic" disabled={isPending} type="submit">
        Yes, resolve it
      </button>
      <button className="hwy-text-button" onClick={() => setIsConfirming(false)} type="button">
        Cancel
      </button>
    </form>
  )
}
