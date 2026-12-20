import { HomeNoteDisplay } from '@/components/HomeNoteDisplay'
import Link from 'next/link'
import React from 'react'

export default function HomePage() {
  return (
    <div className="hwy-home">
      <h1 className="hwy-display">A stranger left this for you.</h1>
      <p className="hwy-lede">
        Words from people who know what it’s like to get sober, start over, and find their way
        through difficult days.
      </p>
      <HomeNoteDisplay />
      <div className="hwy-actions">
        <Link className="hwy-button hwy-button--primary" href="/receive">
          I could use a kind word
        </Link>
        <Link className="hwy-button hwy-button--quiet" href="/leave">
          Leave someone a note
        </Link>
      </div>
    </div>
  )
}
