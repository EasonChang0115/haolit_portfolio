import { INTRO } from '@/data/profile'
import { WORKS } from '@/data/works'
import { getArticles } from '@/lib/articles'
import { llmsTxt } from '@/lib/feeds'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

const PAGES = [
  { path: '/archive', title: '時間軸', summary: '全部文章依年份排列' },
  { path: '/topics', title: '主題', summary: '依主題瀏覽文章' },
  { path: '/services', title: '合作', summary: '可以幫忙做什麼、相關作品、怎麼開始聯絡' },
  { path: '/about', title: '關於我', summary: '經歷、技術與學歷' },
  { path: '/projects', title: '作品', summary: `做過的 ${WORKS.length} 件作品` },
  ...WORKS.map((w) => ({
    path: `/projects/${w.slug}`,
    title: w.name,
    summary: w.ended ? `${w.intro}（${w.ended}）` : w.intro,
  })),
  { path: '/contact', title: '聯絡', summary: '聊聊你的案子' },
]

export function GET() {
  const author = `${site.author.name}，${site.author.jobTitle}。${INTRO}`
  return new Response(llmsTxt(getArticles(), PAGES, author), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
