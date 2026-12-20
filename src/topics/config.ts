/** Shown in this order. Sobriety leads: it's what Here With You is for first. */
export const TOPICS = {
  sobriety: { label: 'Staying sober' },
  starting_over: { label: 'Starting over' },
  loneliness: { label: 'Feeling alone' },
  grief: { label: 'Grief & loss' },
  heartbreak: { label: 'Heartbreak' },
  overwhelmed: { label: 'Feeling overwhelmed' },
} as const

export type TopicSlug = keyof typeof TOPICS

export const TOPIC_ANYTHING = 'anything' as const

export function getTopicLabel(slug: string): string {
  if (slug === TOPIC_ANYTHING) return 'Surprise me'
  return TOPICS[slug as TopicSlug]?.label ?? 'Unknown'
}
