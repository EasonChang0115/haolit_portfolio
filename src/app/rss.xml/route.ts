import { getArticles } from '@/lib/articles'
import { rssXml } from '@/lib/feeds'

export const dynamic = 'force-static'

export function GET() {
  return new Response(rssXml(getArticles()), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
