import type { TopicSlug } from '@/topics/config'

import React from 'react'

type Stamp = { color: 'ochre' | 'sage' | 'terracotta'; drawing: React.ReactNode }

/**
 * One line drawing per topic, on a 64 × 64 stamp. Lines are slightly uneven on purpose.
 * Topics without their own drawing get the lantern.
 */
const stamps: Partial<Record<TopicSlug, Stamp>> = {
  sobriety: {
    color: 'terracotta',
    // A rising sun. Also used for the tab icon in src/app/icon.svg.
    drawing: (
      <>
        <path d="M15 42.2c11.2-.4 22.6.3 34-.1M20.5 47c7.6.3 15.4-.2 23 .1" />
        <path d="M21.2 42c.3-14.2 21.4-14.5 21.7-.1" />
        <path d="M32 25.2c.1-2.2-.1-4 .1-6.2M22.6 29l-4-4.2M41.5 28.9l4.1-4.1M17.2 36.2l-4.7-1.3M46.9 36.2l4.7-1.4" />
      </>
    ),
  },
  starting_over: {
    color: 'sage',
    // An open door
    drawing: (
      <>
        <path d="M22.1 48.2c.2-11.2-.1-21.8.1-32.7 6.6-.2 13.2.1 19.8 0 .1 11-.1 21.8 0 32.6" />
        <path d="M22.4 15.8c4.4 1.6 8.6 3.1 13 4.6.1 10.7-.1 21.5.1 32.3-4.4-1.5-8.8-2.9-13.2-4.4" />
        <path d="M31.4 35.2l.1 2.2M15.5 48.3l6.5-.1M35.7 48.3c4.4-.1 8.5.1 12.8-.1" />
      </>
    ),
  },
  loneliness: {
    color: 'ochre',
    // Two chairs, side by side
    drawing: (
      <>
        <path d="M14 20.5c.2 6.9-.1 13.5 0 20.3 4.6.2 9.2-.1 13.8 0 .1-6.8-.1-13.4.1-20.2M14.1 27.6c4.6-.2 9.1.1 13.7 0M15.6 41l-1.8 8M26.2 41l1.9 8" />
        <path d="M36.2 20.5c.2 6.9-.1 13.5 0 20.3 4.6.2 9.2-.1 13.8 0 .1-6.8-.1-13.4.1-20.2M36.3 27.6c4.6-.2 9.1.1 13.7 0M37.8 41l-1.8 8M48.4 41l1.9 8" />
      </>
    ),
  },
  grief: {
    color: 'sage',
    // A botanical sprig
    drawing: (
      <>
        <path d="M30.8 51c1.7-9 .9-17.3 1.5-25.5" />
        <path d="M32.3 25.3c-4.3-3.8-4.2-8.3.1-12.4 4.1 4.2 4.1 8.7-.1 12.4Z" />
        <path d="M31.9 34.6c-1.5-5.6-5.7-7.9-11.9-7 1.6 5.7 5.7 8 11.9 7ZM32.1 34.3c1.6-5.5 5.8-7.8 12-6.7-1.7 5.6-5.9 7.8-12 6.7Z" />
        <path d="M31.3 44.6c-1.7-5.6-6-7.9-12.3-6.9 1.7 5.6 6 7.9 12.3 6.9ZM31.5 44.3c1.7-5.5 6-7.8 12.3-6.7-1.8 5.6-6.1 7.8-12.3 6.7Z" />
      </>
    ),
  },
  heartbreak: {
    color: 'terracotta',
    // A path winding toward the hills
    drawing: (
      <>
        <path d="M12.5 28.5c6.3-9.7 12-10.3 18.2-.2M27.4 24c5.7-8.4 15.5-8.2 24 4.5M12.5 28.5c13 .3 26-.2 38.9 0" />
        <path d="M33.2 28.6c-8.5 2.7-8.8 5.6-1.6 7.8 5.7 1.8 3.6 4.6-4.1 6.9-4.6 1.4-7.6 4-9 7.2" />
        <path d="M37.2 28.6c-5.2 2.7-4.9 4.2 1.3 6.2 8.9 2.8 7.1 6.7.3 9.3-3.4 1.3-5.3 3.6-5.7 6.5" />
      </>
    ),
  },
}

/** A small lantern, for notes that don't belong to one topic. */
const generalStamp: Stamp = {
  color: 'ochre',
  drawing: (
    <>
      <path d="M25.5 21.5c.1-10 13.1-10 13.1 0" />
      <path d="M23.5 21.6c5.7-.2 11.3.1 17 0l2.5 5.2c-7.4.2-14.7-.1-22 .1l2.5-5.3Z" />
      <path d="M23.2 27c.1 5.9-.1 11.7.1 17.5M40.9 26.9c-.1 5.9.1 11.7-.1 17.6M20.5 44.6c7.7-.2 15.3.1 23 0l.1 4.9c-7.7.1-15.4-.1-23.2.1l.1-5Z" />
      <path d="M32.1 30.5c-5 5-4.4 9.8.1 10.1 4.4-.4 4.8-5.2-.1-10.1Z" />
    </>
  ),
}

/** Decorative, so it's hidden from assistive tech. The stamp hints at the topic, nothing more. */
export function PostageStamp({ topic }: { topic: string }) {
  const { color, drawing } = stamps[topic as TopicSlug] ?? generalStamp

  return (
    <svg
      aria-hidden="true"
      className={`hwy-stamp hwy-stamp--${color}`}
      fill="none"
      viewBox="0 0 64 64"
    >
      <rect className="hwy-stamp__paper" height="60" width="60" x="2" y="2" />
      <rect className="hwy-stamp__perforations" height="60" width="60" x="2" y="2" />
      <rect className="hwy-stamp__frame" height="50" width="50" x="7" y="7" />
      <g className="hwy-stamp__drawing">{drawing}</g>
    </svg>
  )
}
