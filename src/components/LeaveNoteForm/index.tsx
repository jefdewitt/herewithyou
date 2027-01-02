'use client'

import { HelpPrompt } from '@/components/HelpPrompt'
import { LETTER_SALUTATION } from '@/components/Letter'
import { TopicSelector } from '@/components/TopicSelector'
import { AUTHOR_CONTEXT_MAX_LENGTH, NOTE_MAX_LENGTH } from '@/notes/limits'
import { cleanText, countCharacters, validateSubmission } from '@/notes/validateSubmission'
import { TOPIC_OTHER } from '@/topics/config'
import Link from 'next/link'
import React, { useEffect, useId, useRef, useState } from 'react'

type SendState = 'idle' | 'sending' | 'sent'

type Answer = {
  error?: string
  errors?: { authorContext?: string; body?: string; topic?: string }
  showHelp?: boolean
}

/** Sends a note to the private review queue. Nothing is shown to anyone until Jef approves it. */
export function LeaveNoteForm() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [body, setBody] = useState('')
  const [authorContext, setAuthorContext] = useState('')
  const [error, setError] = useState<null | string>(null)
  const [contextError, setContextError] = useState<null | string>(null)
  const [hasAgreed, setHasAgreed] = useState(false)
  const [agreeError, setAgreeError] = useState<null | string>(null)
  const [formError, setFormError] = useState<null | string>(null)
  const [sendState, setSendState] = useState<SendState>('idle')
  const [showHelp, setShowHelp] = useState(false)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null)
  const textareaId = useId()
  const topicPromptId = useId()
  const agreeId = useId()
  const agreeErrorId = useId()
  const honeypotId = useId()
  const countId = useId()
  const errorId = useId()
  const contextId = useId()
  const contextHintId = useId()
  const contextErrorId = useId()

  const characterCount = countCharacters(cleanText(body))
  const isNearLimit = characterCount > NOTE_MAX_LENGTH * 0.9

  useEffect(() => {
    if (sendState === 'sent') {
      confirmationHeadingRef.current?.focus()
    }
  }, [sendState])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (sendState !== 'idle') {
      return
    }

    const topic = selectedTopic ?? TOPIC_OTHER
    const validation = validateSubmission({ authorContext, body, topic })

    setFormError(null)

    if (!validation.isValid) {
      setError(validation.errors.body ?? null)
      setContextError(validation.errors.authorContext ?? null)
      return
    }

    if (!hasAgreed) {
      setAgreeError('Please tick the box to say your note may be shared.')
      return
    }

    setSendState('sending')

    let status = 0
    let answer: Answer = {}

    try {
      const response = await fetch('/api/notes', {
        body: JSON.stringify({
          authorContext,
          body,
          hasAgreed,
          topic,
          website: honeypotRef.current?.value ?? '',
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        signal: AbortSignal.timeout(15_000),
      })

      status = response.status
      answer = (await response.json().catch(() => ({}))) as Answer
    } catch {
      // Offline or timed out: handled below like a server that couldn't save it.
    }

    setShowHelp(answer.showHelp === true)

    if (status === 201) {
      setSendState('sent')
      return
    }

    setSendState('idle')

    if (answer.errors) {
      setError(answer.errors.body ?? answer.errors.topic ?? null)
      setContextError(answer.errors.authorContext ?? null)
      return
    }

    setFormError(
      answer.error ??
        'Your note couldn’t be sent just now. Please keep a copy of it and try again later.',
    )
  }

  if (sendState === 'sent') {
    return (
      <section className="hwy-confirmation">
        <h1 className="hwy-heading" ref={confirmationHeadingRef} tabIndex={-1}>
          Thank you for leaving something for someone else.
        </h1>
        <p className="hwy-lede">
          Every note is reviewed before it’s shared to help keep this space safe.
        </p>
        {showHelp ? <CrisisHelp /> : <HelpPrompt />}
        <div className="hwy-actions">
          <Link className="hwy-button hwy-button--primary" href="/">
            Read a note
          </Link>
        </div>
      </section>
    )
  }

  if (selectedTopic === null) {
    return (
      <section>
        <h1 className="hwy-heading" id={topicPromptId}>
          What have you been through?
        </h1>
        <p className="hwy-lede">Choose something you could speak honestly about.</p>
        <TopicSelector
          generalTopic={TOPIC_OTHER}
          labelledBy={topicPromptId}
          onSelect={setSelectedTopic}
        />
        <HelpPrompt />
      </section>
    )
  }

  return (
    <section className="hwy-leave">
      <h1 className="hwy-heading">Leave something for someone going through it now.</h1>
      <p className="hwy-lede">Tell them something you&apos;ve lived.</p>
      <p className="hwy-lede">
        You don&apos;t need to give advice or say something profound. Just leave a few honest words for
        someone going through something you&apos;ve been through.
      </p>
      <p className="hwy-lede">Your own words, please. Rough is fine.</p>
      <form className="hwy-form" noValidate onSubmit={handleSubmit}>
        <label className="hwy-visually-hidden" htmlFor={textareaId}>
          Your note
        </label>
        <div className="hwy-paper-field">
          <p className="hwy-letter__salutation">{LETTER_SALUTATION}</p>
          <textarea
            aria-describedby={`${countId}${error ? ` ${errorId}` : ''}`}
            aria-invalid={error ? true : undefined}
            className="hwy-textarea"
            id={textareaId}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(event) => {
              setBody(event.target.value)
              if (error) {
                setError(null)
              }
            }}
            placeholder="Start anywhere…"
            rows={10}
            value={body}
          />
        </div>
        <div className="hwy-form__meta">
          {error ? (
            <p className="hwy-form__error" id={errorId} role="alert">
              {error}
            </p>
          ) : (
            <p className="hwy-form__hint">No names, no sign-up. It stays anonymous.</p>
          )}
          <p
            className={`hwy-form__count${isNearLimit ? ' hwy-form__count--near' : ''}`}
            id={countId}
          >
            {characterCount} / {NOTE_MAX_LENGTH}
            <span className="hwy-visually-hidden"> characters</span>
          </p>
        </div>
        <div className="hwy-form__field">
          <label className="hwy-form__label" htmlFor={contextId}>
            A little about what you’ve lived through (optional)
          </label>
          <input
            aria-describedby={`${contextHintId}${contextError ? ` ${contextErrorId}` : ''}`}
            aria-invalid={contextError ? true : undefined}
            autoComplete="off"
            className="hwy-input"
            id={contextId}
            maxLength={AUTHOR_CONTEXT_MAX_LENGTH}
            onChange={(event) => {
              setAuthorContext(event.target.value)
              setContextError(null)
            }}
            placeholder="From someone four years sober."
            type="text"
            value={authorContext}
          />
          <p className="hwy-form__hint" id={contextHintId}>
            Shown at the bottom of your note. Please leave out names, places, or anything else that
            could identify you or someone else.
          </p>
          {contextError && (
            <p className="hwy-form__error" id={contextErrorId} role="alert">
              {contextError}
            </p>
          )}
        </div>
        {/* Hidden from people. Only bots and over-eager autofill fill it in. */}
        <div aria-hidden="true" className="hwy-honeypot">
          <label htmlFor={honeypotId}>Website</label>
          <input autoComplete="off" id={honeypotId} name="website" ref={honeypotRef} tabIndex={-1} type="text" />
        </div>
        <div className="hwy-form__field">
          <div className="hwy-check">
            <input
              aria-describedby={agreeError ? agreeErrorId : undefined}
              aria-invalid={agreeError ? true : undefined}
              checked={hasAgreed}
              className="hwy-check__box"
              id={agreeId}
              onChange={(event) => {
                setHasAgreed(event.target.checked)
                setAgreeError(null)
              }}
              type="checkbox"
            />
            <label className="hwy-check__label" htmlFor={agreeId}>
              I understand my note may be shared publicly on Here With You, anonymously, after a
              person has read it. <Link href="/privacy">How notes are handled</Link>
            </label>
          </div>
          {agreeError && (
            <p className="hwy-form__error" id={agreeErrorId} role="alert">
              {agreeError}
            </p>
          )}
        </div>
        {formError && (
          <p className="hwy-form__error" role="alert">
            {formError}
          </p>
        )}
        {showHelp && <CrisisHelp />}
        <div className="hwy-actions">
          <button
            aria-disabled={sendState === 'sending'}
            className="hwy-button hwy-button--primary"
            type="submit"
          >
            {sendState === 'sending' ? 'Sending…' : 'Leave this note'}
          </button>
          <Link className="hwy-button hwy-button--quiet" href="/">
            Never mind
          </Link>
        </div>
      </form>
      <HelpPrompt />
    </section>
  )
}

/**
 * Shown when a note suggests the writer may be in danger, whether or not it was accepted.
 * Gentle, and never a reason to hide the note or the form.
 */
function CrisisHelp() {
  return (
    <div className="hwy-crisis-help" role="note">
      <p>
        It sounds like you might be carrying something heavy right now. You don’t have to wait for a
        note, and you don’t have to carry it alone.
      </p>
      <p>
        In the US, you can call or text <a href="tel:988">988</a> any time, free. Elsewhere,{' '}
        <Link href="/help">find free, 24/7 support where you are</Link>.
      </p>
    </div>
  )
}
