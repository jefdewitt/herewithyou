import type { Metadata } from 'next'

import React from 'react'

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: 'Moderation · Here With You',
}

/** Doesn't check access: layouts don't run again on every navigation. Each page checks for itself. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="hwy-admin">{children}</div>
}
