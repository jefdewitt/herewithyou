import { getPublishedTopics } from '@/notes/publishedNotes'
import { TOPICS } from '@/topics/config'
import { connection } from 'next/server'

const headers = { 'Cache-Control': 'no-store' }

/** Topics with at least one note to read, in display order. */
export async function GET() {
  // Without this, the answer would be fixed when the site is built.
  await connection()

  try {
    const published = await getPublishedTopics()
    const topics = Object.keys(TOPICS).filter((topic) => published.includes(topic))

    return Response.json({ topics }, { headers })
  } catch (error) {
    console.error(error)

    return Response.json({ error: 'Topics are unavailable right now' }, { headers, status: 503 })
  }
}
