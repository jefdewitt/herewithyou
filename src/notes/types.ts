export type Note = {
  body: string
  createdAt: string
  id: string
  /** `seed` notes ship with the prototype; `local` notes were written in this browser. */
  source: 'local' | 'seed'
  /** Topic this note belongs to */
  topic: string
  /**
   * What the writer chose to say about their own experience, e.g. "From someone four years sober."
   * Only ever in their words: never inferred or generated.
   */
  authorContext?: string
  /** Older notes may be signed. New ones have `authorContext` instead. */
  signature?: string
}
