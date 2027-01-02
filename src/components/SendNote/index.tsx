'use client'

import type { Note } from '@/notes/types'

import { formatNoteForSending, SEND_SUBJECT } from '@/notes/formatNoteForSending'
import React, { useState } from 'react'

type Status = 'copied' | 'copyFailed' | 'emailOpened' | 'idle'

/**
 * Hands a note to the reader's own apps: the share sheet where there is one, otherwise email.
 * Nothing is sent by us, and we never see who it goes to.
 */
export function SendNote({ note }: { note: Note }) {
  const [status, setStatus] = useState<Status>('idle')

  const handleSend = async () => {
    const text = formatNoteForSending({ note })

    if (typeof navigator.share === 'function') {
      try {
        // No title: some apps, such as Messages, glue it onto the first line with no space.
        await navigator.share({ text })
        return
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
      }
    }

    window.location.href = `mailto:?subject=${encodeURIComponent(SEND_SUBJECT)}&body=${encodeURIComponent(
      text.replace(/\n/g, '\r\n'),
    )}`
    setStatus('emailOpened')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatNoteForSending({ note }))
      setStatus('copied')
    } catch {
      setStatus('copyFailed')
    }
  }

  return (
    <div className="hwy-send">
      <button className="hwy-send__button" onClick={handleSend} type="button">
        Send this to someone
      </button>
      {status !== 'idle' && (
        <button className="hwy-send__button" onClick={handleCopy} type="button">
          Copy it instead
        </button>
      )}
      <p className="hwy-send__status" role="status">
        {status === 'emailOpened' && 'Opening your email app.'}
        {status === 'copied' && 'Copied. Paste it wherever you like.'}
        {status === 'copyFailed' && 'Couldn’t copy it. You can select the note’s text instead.'}
      </p>
    </div>
  )
}
