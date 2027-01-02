import 'server-only'

import { createPublicClient } from '@/lib/supabase/public'

/** Everything the public may know about a note. */
export type PublishedNote = {
  authorContext: null | string
  body: string
  id: string
  topic: string
}

/** Returns `null` when no published note matches. Throws when the database can't be reached. */
export async function getRandomPublishedNote({
  excludeIds,
  topic,
}: {
  excludeIds: string[]
  topic: null | string
}): Promise<null | PublishedNote> {
  const { data, error } = await createPublicClient().rpc('random_published_note', {
    p_category: topic,
    p_exclude: excludeIds,
  })

  if (error) {
    throw new Error(`Couldn't read a note: ${error.message}`)
  }

  const row = data?.[0]

  // Named one by one, so a new database column can't reach the public by accident.
  return row
    ? { authorContext: row.author_context, body: row.body, id: row.id, topic: row.category }
    : null
}

/** Topics with at least one published note. */
export async function getPublishedTopics(): Promise<string[]> {
  const { data, error } = await createPublicClient().rpc('published_categories')

  if (error) {
    throw new Error(`Couldn't read topics: ${error.message}`)
  }

  return (data ?? []).map(({ category }: { category: string }) => category)
}

/** The published notes among `ids`. The database's access rules hide every other note. */
export async function getPublishedNotesByIds(ids: string[]): Promise<PublishedNote[]> {
  const { data, error } = await createPublicClient()
    .from('notes')
    .select('id, body, author_context, category')
    .in('id', ids)

  if (error) {
    throw new Error(`Couldn't read notes: ${error.message}`)
  }

  return (data ?? []).map((row) => ({
    authorContext: row.author_context,
    body: row.body,
    id: row.id,
    topic: row.category,
  }))
}
