import type { Metadata } from 'next'

import Link from 'next/link'
import React from 'react'

export const metadata: Metadata = {
  title: 'How notes are handled · Here With You',
}

/** Privacy notice and writing guidelines. Keep it in step with docs/moderation-policy.md. */
export default function PrivacyPage() {
  return (
    <section className="hwy-help hwy-privacy">
      <h1 className="hwy-heading">How notes are handled</h1>

      <h2 className="hwy-privacy__heading">What happens to your note</h2>
      <ul className="hwy-help__list">
        <li>
          Every note is read by a person before it’s shared. Some are never shared. We don’t edit
          anyone’s words: a note is shared as written, or not at all.
        </li>
        <li>
          Once it’s shared, anyone can read it, and readers can pass it on to others. We can take a
          note down from this site, but not from copies people have made.
        </li>
        <li>Notes that aren’t shared, or are taken down, are deleted after 90 days.</li>
      </ul>

      <h2 className="hwy-privacy__heading">What we keep, and what we don’t</h2>
      <ul className="hwy-help__list">
        <li>
          We keep your note, the topic you chose and the optional line about you. There’s no
          account, and we don’t ask for your name or email.
        </li>
        <li>
          We don’t store your IP address. To stop spam, we keep a scrambled code made from it for up
          to two days. It can’t be turned back into the address.
        </li>
        <li>
          Notes you save to your pocket stay in your own browser. We never see them, and nobody is
          told.
        </li>
        <li>
          The site runs on Vercel and Supabase, which handle requests and store notes for us. Like
          any web host, Vercel briefly logs the requests it serves.
        </li>
      </ul>

      <h2 className="hwy-privacy__heading">What we can share</h2>
      <p>Notes from your own experience, in your own words. Rough is fine. We can’t share notes that:</p>
      <ul className="hwy-help__list">
        <li>name or could identify anyone, including you, or include links or contact details</li>
        <li>encourage self-harm, drinking, using or relapse, even gently</li>
        <li>
          give instructions for detox or withdrawal, or tell someone to stop their medication.
          Stopping alcohol or some drugs suddenly can be dangerous
        </li>
        <li>dwell on injury, death or drug use in graphic detail, or describe any way of self-harm</li>
        <li>shame anyone, or advertise, ask for anything, or harass</li>
        <li>weren’t written by you, such as notes written by AI</li>
      </ul>

      <h2 className="hwy-privacy__heading">If something’s wrong</h2>
      <p>
        If a note shouldn’t be here, including one you wrote, choose “Report this note” under it.
        Reports are read by a person, and a note can come down straight away.
      </p>

      <p>
        Here With You is a collection of peer encouragement. It is not a crisis service, medical
        service, or substitute for professional care. Submissions are not monitored in real time.{' '}
        <Link href="/help">Free, 24/7 support</Link>
      </p>

      <div className="hwy-actions">
        <Link className="hwy-button hwy-button--quiet" href="/">
          Return home
        </Link>
      </div>
    </section>
  )
}
