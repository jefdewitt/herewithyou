import { ReceiveNote } from '@/components/ReceiveNote'
import React from 'react'

export default function HomePage() {
  return (
    <div className="hwy-home">
      <h1 className="hwy-display">A stranger left this for you.</h1>
      <p className="hwy-lede">
        Words from people who know what it’s like to get sober, start over, and find their way
        through difficult days.
      </p>
      <ReceiveNote />
    </div>
  )
}
