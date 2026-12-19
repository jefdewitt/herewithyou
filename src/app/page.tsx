import { HomeNoteDisplay } from '@/components/HomeNoteDisplay'
import Link from 'next/link'
import React from 'react'

export default function HomePage() {
  return (
    <div className="hwy-home">
      <h1 className="hwy-display">A stranger left this for you.</h1>
      <p className="hwy-lede">
        Words from people who’ve been where you are: getting sober, grieving, starting over.
      </p>
      <HomeNoteDisplay />
      <div className="hwy-actions">
        <Link className="hwy-button hwy-button--primary" href="/receive">
          I could use a kind word
        </Link>
        <Link className="hwy-button hwy-button--quiet" href="/leave">
          I want to leave one for someone else
        </Link>
      </div>
    </div>
  )
}
