import type { Metadata } from 'next'

import { ReceiveNote } from '@/components/ReceiveNote'
import React from 'react'

export const metadata: Metadata = {
  title: 'A note for you · Here With You',
}

export default function ReceivePage() {
  return (
    <>
      <ReceiveNote />
    </>
  )
}
