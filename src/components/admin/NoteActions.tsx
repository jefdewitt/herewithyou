'use client'

import type { NoteStatus } from '@/admin/moderationNotes'

import { moderateNote } from '@/admin/actions'
import React, { useActionState, useId, useState } from 'react'

type Action = 'hold' | 'publish' | 'reject' | 'withdraw'

const actionsByStatus: Record<NoteStatus, Action[]> = {
  held: ['publish', 'reject'],
  pending: ['publish', 'hold', 'reject'],
  published: ['withdraw'],
  rejected: ['hold'],
  withdrawn: ['hold'],
}

const labels: Record<Action, string> = {
  hold: 'Hold for later',
  publish: 'Publish',
  reject: 'Reject',
  withdraw: 'Withdraw',
}

const confirmations: Record<Action, string> = {
  hold: 'Hold this note? It stays private until you decide.',
  publish: 'Publish this note? Anyone will be able to read it.',
  reject: 'Reject this note? It stays private and is deleted after 90 days.',
  withdraw: 'Withdraw this note? Readers stop getting it right away.',
}

/** Each decision takes two steps, so nothing is published by a stray click. */
export function NoteActions({
  isHighRisk,
  noteId,
  status,
}: {
  isHighRisk: boolean
  noteId: string
  status: NoteStatus
}) {
  const [chosenAction, setChosenAction] = useState<Action | null>(null)
  const [{ error }, formAction, isPending] = useActionState(moderateNote, {})
  const reasonId = useId()
  const isUndo = status === 'rejected' || status === 'withdrawn'
  const getLabel = (action: Action) => (isUndo ? 'Return to review' : labels[action])

  if (!chosenAction || !actionsByStatus[status].includes(chosenAction)) {
    return (
      <div className="hwy-admin-note__actions">
        {actionsByStatus[status].map((action) => (
          <button
            className="hwy-topic"
            key={action}
            onClick={() => setChosenAction(action)}
            type="button"
          >
            {getLabel(action)}
          </button>
        ))}
      </div>
    )
  }

  const isReasonRequired = chosenAction === 'publish' && isHighRisk

  return (
    <form action={formAction} className="hwy-admin-form hwy-admin-note__confirm">
      <p>
        {isUndo ? 'Return this note to review? It stays private.' : confirmations[chosenAction]}
      </p>
      <input name="action" type="hidden" value={chosenAction} />
      <input name="noteId" type="hidden" value={noteId} />
      <label className="hwy-form__label" htmlFor={reasonId}>
        {isReasonRequired ? 'Why is this safe to publish despite the high-risk flag?' : 'Reason (optional)'}
      </label>
      <input
        autoFocus
        className="hwy-input"
        id={reasonId}
        maxLength={1000}
        name="reason"
        required={isReasonRequired}
      />
      {error && (
        <p className="hwy-form__error" role="alert">
          {error}
        </p>
      )}
      <div className="hwy-admin-note__actions">
        <button className="hwy-button hwy-button--primary" disabled={isPending} type="submit">
          Yes, {getLabel(chosenAction).toLowerCase()}
        </button>
        <button className="hwy-text-button" onClick={() => setChosenAction(null)} type="button">
          Cancel
        </button>
      </div>
    </form>
  )
}
