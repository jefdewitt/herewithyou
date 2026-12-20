import type { Metadata } from 'next'

import Link from 'next/link'
import React from 'react'

export const metadata: Metadata = {
  title: 'Why this exists · Here With You',
}

/** The founder's own words. Don't edit the copy without their approval. */
export default function WhyPage() {
  return (
    <section className="hwy-why">
      <h1 className="hwy-heading">Why this exists</h1>
      <p>
        I got sober in July of 2016. Along the way, some of the most helpful things anyone ever said
        to me came from people I barely knew.
      </p>
      <p>
        They weren’t trying to fix me. They were sharing what they’d been through and helping me
        understand that I wasn’t alone.
      </p>
      <p>I wanted to create a place where more of that could happen.</p>
      <p>
        Here With You began with sobriety, but it’s for anyone who could use a kind word from
        another human being.
      </p>
      <p className="hwy-why__signature">— Jef</p>
      <div className="hwy-actions">
        <Link className="hwy-button hwy-button--quiet" href="/">
          Read a note
        </Link>
      </div>
    </section>
  )
}
