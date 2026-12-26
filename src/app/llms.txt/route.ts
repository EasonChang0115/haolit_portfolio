import { getArticles } from '@/lib/articles'
import { llmsTxt } from '@/lib/feeds'

export const dynamic = 'force-static'

export function GET() {
  return new Response(llmsTxt(getArticles()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
