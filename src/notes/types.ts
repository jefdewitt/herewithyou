export type Note = {
  body: string
  id: string
  /**
   * `published` notes come from the database. `seed` notes ship with the site, as the fallback.
   * `local` notes were written in this browser by the old test version.
   */
  source: 'local' | 'published' | 'seed'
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
