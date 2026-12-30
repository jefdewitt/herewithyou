import type { Metadata } from 'next'

import Link from 'next/link'
import React from 'react'

export const metadata: Metadata = {
  title: 'Leave a note · Here With You',
}

/**
 * Leaving notes waits until every note can be read by a person before it's shared.
 * The form is in `@/components/LeaveNoteForm`, ready to come back once that's in place.
 */
export default function LeavePage() {
  return (
    <section className="hwy-help">
      <h1 className="hwy-heading">Leaving a note is coming soon</h1>
      <p>
        Soon you’ll be able to leave a few words for someone who needs them. Every note will be
        read by a person before it’s shared, and that part is still being built.
      </p>
      <p>Until then, there are notes here waiting to be read.</p>
      <div className="hwy-actions">
        <Link className="hwy-button hwy-button--primary" href="/">
          Read a note
        </Link>
      </div>
    </section>
  )
}
