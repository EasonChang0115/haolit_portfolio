import { WORKS } from '@/data/works'
import { getArticles } from '@/lib/articles'
import { llmsTxt } from '@/lib/feeds'

export const dynamic = 'force-static'

const PAGES = [
  { path: '/about', title: '關於我', summary: '經歷與學歷' },
  { path: '/projects', title: '作品', summary: `做過的 ${WORKS.length} 件作品` },
  ...WORKS.map((w) => ({
    path: `/projects/${w.slug}`,
    title: w.name,
    summary: w.ended ? `${w.intro}（${w.ended}）` : w.intro,
  })),
  { path: '/contact', title: '聯絡', summary: '聊聊你的案子' },
]

export function GET() {
  return new Response(llmsTxt(getArticles(), PAGES), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
