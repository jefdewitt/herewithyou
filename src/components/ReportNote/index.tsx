'use client'

import type { Note } from '@/notes/types'

import { REPORT_DETAILS_MAX_LENGTH } from '@/notes/limits'
import { REPORT_REASONS, type ReportReason } from '@/notes/reports'
import React, { useId, useRef, useState } from 'react'

type State = 'closed' | 'open' | 'sending' | 'sent'

/** A quiet way to flag a published note for the moderator. Notes that ship with the site have none. */
export function ReportNote({ note }: { note: Note }) {
  const [state, setState] = useState<State>('closed')
  const [reason, setReason] = useState<null | ReportReason>(null)
  const [details, setDetails] = useState('')
  const [error, setError] = useState<null | string>(null)
  const legendId = useId()
  const detailsId = useId()
  const errorId = useId()
  const thanksRef = useRef<HTMLParagraphElement>(null)

  if (note.source !== 'published') {
    return null
  }

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (state === 'sending') {
      return
    }

    if (!reason) {
      setError('Please choose what’s wrong.')
      return
    }

    setState('sending')
    setError(null)

    try {
      const response = await fetch('/api/reports', {
        body: JSON.stringify({ details, noteId: note.id, reason }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        signal: AbortSignal.timeout(15_000),
      })

      if (response.status === 201) {
        setState('sent')
        requestAnimationFrame(() => thanksRef.current?.focus())
        return
      }

      const answer = (await response.json().catch(() => ({}))) as { error?: string }
      setError(answer.error ?? 'Your report couldn’t be sent just now. Please try again later.')
    } catch {
      setError('Your report couldn’t be sent just now. Please try again later.')
    }

    setState('open')
  }

  if (state === 'sent') {
    return (
      <p className="hwy-report__thanks" ref={thanksRef} tabIndex={-1}>
        Thank you. A person will read your report.
      </p>
    )
  }

  if (state === 'closed') {
    return (
      <div className="hwy-report">
        <button className="hwy-report__toggle" onClick={() => setState('open')} type="button">
          Report this note
        </button>
      </div>
    )
  }

  return (
    <form className="hwy-report hwy-report--open" noValidate onSubmit={send}>
      <fieldset
        aria-describedby={error ? errorId : undefined}
        aria-labelledby={legendId}
        className="hwy-report__reasons"
      >
        <legend className="hwy-report__legend" id={legendId}>
          What’s wrong with this note?
        </legend>
        {REPORT_REASONS.map((option) => (
          <label className="hwy-check hwy-report__reason" key={option.value}>
            <input
              checked={reason === option.value}
              className="hwy-check__box"
              name={`report-${note.id}`}
              onChange={() => {
                setReason(option.value)
                setError(null)
              }}
              type="radio"
              value={option.value}
            />
            <span className="hwy-check__label">{option.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="hwy-form__label" htmlFor={detailsId}>
        Anything else we should know? (optional)
      </label>
      <textarea
        className="hwy-input hwy-report__details"
        id={detailsId}
        maxLength={REPORT_DETAILS_MAX_LENGTH}
        onChange={(event) => setDetails(event.target.value)}
        rows={3}
        value={details}
      />
      {error && (
        <p className="hwy-form__error" id={errorId} role="alert">
          {error}
        </p>
      )}
      <div className="hwy-report__actions">
        <button
          aria-disabled={state === 'sending'}
          className="hwy-button hwy-button--primary"
          type="submit"
        >
          {state === 'sending' ? 'Sending…' : 'Send report'}
        </button>
        <button className="hwy-send__button" onClick={() => setState('closed')} type="button">
          Cancel
        </button>
      </div>
    </form>
  )
}
