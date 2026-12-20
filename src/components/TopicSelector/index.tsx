'use client'

import { getTopicLabel, TOPIC_ANYTHING, TOPIC_OTHER, TOPICS } from '@/topics/config'
import React from 'react'

export interface TopicSelectorProps {
  /** The last option, which isn't tied to a topic. */
  generalTopic?: typeof TOPIC_ANYTHING | typeof TOPIC_OTHER
  /** Id of the heading or text that asks the question. */
  labelledBy: string
  onSelect: (topic: string) => void
  /** Pass this, even as `null`, when the choice stays on screen. Leave it out when it doesn't. */
  selectedTopic?: null | string
  /** Topics to offer, besides the general one. Defaults to all of them. */
  topics?: string[]
}

export function TopicSelector({
  generalTopic = TOPIC_ANYTHING,
  labelledBy,
  onSelect,
  selectedTopic,
  topics = Object.keys(TOPICS),
}: TopicSelectorProps) {
  return (
    <div aria-labelledby={labelledBy} className="hwy-topics" role="group">
      {[...topics, generalTopic].map((topic) => (
        <button
          aria-pressed={selectedTopic === undefined ? undefined : topic === selectedTopic}
          className="hwy-topic"
          key={topic}
          onClick={() => onSelect(topic)}
          type="button"
        >
          {getTopicLabel(topic)}
        </button>
      ))}
    </div>
  )
}
