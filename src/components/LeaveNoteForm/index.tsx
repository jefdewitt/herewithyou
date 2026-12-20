'use client'

import { HelpPrompt } from '@/components/HelpPrompt'
import { LETTER_SALUTATION } from '@/components/Letter'
import { TopicSelector } from '@/components/TopicSelector'
import { AUTHOR_CONTEXT_MAX_LENGTH, NOTE_MAX_LENGTH } from '@/notes/limits'
import { addNote } from '@/notes/noteStore'
import { cleanText, countCharacters, validateSubmission } from '@/notes/validateSubmission'
import { TOPIC_OTHER } from '@/topics/config'
import Link from 'next/link'
import React, { useEffect, useId, useRef, useState } from 'react'

export function LeaveNoteForm() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [body, setBody] = useState('')
  const [authorContext, setAuthorContext] = useState('')
  const [error, setError] = useState<null | string>(null)
  const [contextError, setContextError] = useState<null | string>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null)
  const textareaId = useId()
  const topicPromptId = useId()
  const testNoticeId = useId()
  const countId = useId()
  const errorId = useId()
  const contextId = useId()
  const contextHintId = useId()
  const contextErrorId = useId()

  const characterCount = countCharacters(cleanText(body))
  const isNearLimit = characterCount > NOTE_MAX_LENGTH * 0.9

  useEffect(() => {
    if (isSubmitted) {
      confirmationHeadingRef.current?.focus()
    }
  }, [isSubmitted])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validation = validateSubmission({
      authorContext,
      body,
      topic: selectedTopic ?? TOPIC_OTHER,
    })

    if (!validation.isValid) {
      setError(validation.errors.body ?? null)
      setContextError(validation.errors.authorContext ?? null)
      return
    }

    addNote(validation.submission)
    setIsSubmitted(true)
  }

  if (isSubmitted) {
    return (
      <section className="hwy-confirmation">
        <h1 className="hwy-heading" ref={confirmationHeadingRef} tabIndex={-1}>
          Thank you for writing this.
        </h1>
        <p className="hwy-lede">
          Here With You is still being tested, so your note hasn’t been sent to anyone. It stays in
          this browser, and you may come across it here as you read.
        </p>
        <HelpPrompt />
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
      <p className="hwy-test-notice" id={testNoticeId}>
        This is a test version. What you write stays in this browser and isn’t sent to anyone.
      </p>
      <form className="hwy-form" noValidate onSubmit={handleSubmit}>
        <label className="hwy-visually-hidden" htmlFor={textareaId}>
          Your note
        </label>
        <div className="hwy-paper-field">
          <p className="hwy-letter__salutation">{LETTER_SALUTATION}</p>
          <textarea
            aria-describedby={`${testNoticeId} ${countId}${error ? ` ${errorId}` : ''}`}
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
        <div className="hwy-actions">
          <button className="hwy-button hwy-button--primary" type="submit">
            Leave this note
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
