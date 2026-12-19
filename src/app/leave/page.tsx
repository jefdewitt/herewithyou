import type { Metadata } from 'next'

import { LeaveNoteForm } from '@/components/LeaveNoteForm'
import { Wordmark } from '@/components/Wordmark'
import React from 'react'

export const metadata: Metadata = {
  title: 'Leave a note · Here With You',
}

export default function LeavePage() {
  return (
    <>
      <Wordmark />
      <LeaveNoteForm />
    </>
  )
}
