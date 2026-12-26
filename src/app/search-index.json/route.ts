import { getArticles } from '@/lib/articles'
import { toSearchText } from '@/lib/search'

export const dynamic = 'force-static'

export function GET() {
  return Response.json(
    getArticles().map(({ slug, title, date, topic, tags, summary, body }) => ({
      slug,
      title,
      date,
      topic,
      tags,
      summary,
      text: toSearchText(body),
    })),
  )
}
