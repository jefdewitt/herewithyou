'use client'

import { TOPIC_ANYTHING, TOPICS, getTopicLabel } from '@/topics/config'
import React from 'react'

export interface TopicSelectorProps {
  /** Label for the option that isn't tied to a topic. */
  anythingLabel?: string
  /** Id of the heading or text that asks the question. */
  labelledBy: string
  onSelect: (topic: string) => void
  /** Pass this, even as `null`, when the choice stays on screen. Leave it out when it doesn't. */
  selectedTopic?: null | string
  /** Topics to offer, besides "Anything". Defaults to all of them. */
  topics?: string[]
}

export function TopicSelector({
  anythingLabel = getTopicLabel(TOPIC_ANYTHING),
  labelledBy,
  onSelect,
  selectedTopic,
  topics = Object.keys(TOPICS),
}: TopicSelectorProps) {
  return (
    <div aria-labelledby={labelledBy} className="hwy-topics" role="group">
      {[...topics, TOPIC_ANYTHING].map((topic) => (
        <button
          aria-pressed={selectedTopic === undefined ? undefined : topic === selectedTopic}
          className="hwy-topic"
          key={topic}
          onClick={() => onSelect(topic)}
          type="button"
        >
          {topic === TOPIC_ANYTHING ? anythingLabel : getTopicLabel(topic)}
        </button>
      ))}
    </div>
  )
}
