import Link from 'next/link'
import React from 'react'

export function SiteHeader() {
  return (
    <header className="hwy-header">
      <Link className="hwy-wordmark" href="/">
        Here With You
        <svg
          aria-hidden="true"
          className="hwy-wordmark__stroke"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 200 10"
        >
          <path d="M2 5.5C46 8.6 121 8.4 198 2.5" />
        </svg>
      </Link>
      <div className="hwy-header__intro">
        <p className="hwy-header__tagline">A little help being human.</p>
        <p className="hwy-header__purpose">
          To help you stay sober, get through a difficult day, or feel a little less alone.
        </p>
      </div>
    </header>
  )
}
