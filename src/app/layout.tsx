import type { Metadata, Viewport } from 'next'

import { SiteHeader } from '@/components/SiteHeader'
import { Caveat, Newsreader } from 'next/font/google'
import Link from 'next/link'
import React from 'react'

import './styles.css'

const newsreader = Newsreader({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-newsreader',
})

const caveat = Caveat({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-caveat',
  weight: '500',
})

export const metadata: Metadata = {
  description:
    "Words from people who know what it's like to get sober, start over, and find their way through difficult days.",
  title: 'Here With You',
}

export const viewport: Viewport = {
  themeColor: '#efe8db',
}

export default function HereWithYouLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${newsreader.variable} ${caveat.variable}`} lang="en">
      <body className="hwy">
        <a className="hwy-skip-link" href="#main">
          Skip to content
        </a>
        <div className="hwy-page">
          <SiteHeader />
          <main className="hwy-main" id="main">
            {children}
          </main>
          <footer className="hwy-footer">
            <Link className="hwy-footer__link" href="/help">
              In crisis? Free, 24/7 support
            </Link>
            <Link className="hwy-footer__link" href="/why">
              Why this exists
            </Link>
            <Link className="hwy-footer__link" href="/privacy">
              How notes are handled
            </Link>
          </footer>
        </div>
      </body>
    </html>
  )
}
