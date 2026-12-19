/** Shown in this order. Sobriety leads: it's what Here With You is for first. */
export const TOPICS = {
  sobriety: { label: 'Sobriety & Recovery' },
  grief: { label: 'Grief' },
  heartbreak: { label: 'Heartbreak' },
  loneliness: { label: 'Loneliness' },
  starting_over: { label: 'Starting Over' },
} as const

export type TopicSlug = keyof typeof TOPICS

export const TOPIC_ANYTHING = 'anything' as const

export function getTopicLabel(slug: string | typeof TOPIC_ANYTHING): string {
  if (slug === TOPIC_ANYTHING) return 'Anything / Surprise Me'
  return TOPICS[slug as TopicSlug]?.label ?? 'Unknown'
}
