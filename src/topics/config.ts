/** Shown in this order. Sobriety leads: it's what Here With You is for first. */
export const TOPICS = {
  sobriety: { label: 'Staying sober' },
  starting_over: { label: 'Day one, starting over' },
  loneliness: { label: 'Feeling alone' },
  grief: { label: 'Sitting with grief' },
  heartbreak: { label: 'Breaking old patterns' },
  overwhelmed: { label: 'Feeling overwhelmed' },
} as const

export type TopicSlug = keyof typeof TOPICS

export const TOPIC_ANYTHING = 'anything' as const

/** For notes that don't fit a topic. Only offered when writing. */
export const TOPIC_OTHER = 'other' as const

export function getTopicLabel(slug: string): string {
  if (slug === TOPIC_ANYTHING) return 'Surprise me'
  if (slug === TOPIC_OTHER) return 'Something else'
  return TOPICS[slug as TopicSlug]?.label ?? 'Unknown'
}
