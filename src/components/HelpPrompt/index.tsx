import Link from 'next/link'
import React from 'react'

/** Writing about a hard time can bring it back, so help is offered where people write too. */
export function HelpPrompt() {
  return (
    <p className="hwy-help-prompt">
      Having a hard time yourself right now? You don’t have to wait for a note.{' '}
      <Link href="/help">Get immediate help</Link>
    </p>
  )
}
