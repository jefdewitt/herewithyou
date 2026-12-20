'use client'

import { TOPIC_ANYTHING, TOPICS, getTopicLabel } from '@/topics/config'
import React, { useId } from 'react'

export interface TopicSelectorProps {
  onSelect: (topic: string) => void
  title: string
  /** Topics to offer, besides "Anything". Defaults to all of them. */
  topics?: string[]
}

export function TopicSelector({
  onSelect,
  title,
  topics = Object.keys(TOPICS),
}: TopicSelectorProps) {
  const fieldsetId = useId()

  return (
    <section className="hwy-topic-selector">
      <h1 className="hwy-heading">{title}</h1>
      <fieldset id={fieldsetId}>
        <legend className="hwy-visually-hidden">{title}</legend>
        <div className="hwy-topic-buttons">
          {[...topics, TOPIC_ANYTHING].map((topic) => (
            <button
              key={topic}
              type="button"
              className={`hwy-button hwy-button--topic hwy-button--topic-${topic}`}
              onClick={() => onSelect(topic)}
            >
              {getTopicLabel(topic)}
            </button>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
