import type { Metadata } from 'next'

import { LeaveNoteForm } from '@/components/LeaveNoteForm'
import { isIntakeSetUp } from '@/lib/supabase/intake'
import Link from 'next/link'
import { connection } from 'next/server'
import React from 'react'

export const metadata: Metadata = {
  title: 'Leave a note · Here With You',
}

/** The form, once the database is connected. Until then, a short "coming soon". */
export default async function LeavePage() {
  // Decided per request, so adding the keys in Vercel switches it on.
  await connection()

  if (isIntakeSetUp()) {
    return <LeaveNoteForm />
  }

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
