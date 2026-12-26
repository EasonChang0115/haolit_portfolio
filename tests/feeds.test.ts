import { describe, expect, it } from 'vitest'
import { getArticles } from '@/lib/articles'
import { articleMarkdown, llmsTxt, rssXml } from '@/lib/feeds'
import { blogPostingJsonLd } from '@/lib/jsonld'
import { buildSitemap } from '@/lib/sitemap'
import robots from '@/app/robots'

const articles = getArticles()
const sample = {
  slug: 'a',
  title: 'A & <B>',
  date: '2020-01-02',
  topic: '前端' as const,
  tags: ['x'],
  summary: '摘要',
  keyPoints: ['一', '二'],
  legacyPath: '/blogs/frontEnd/2020/20200102_1.html',
  body: '![圖](/images/a.png) [站內](/articles/b)\n\n:::tip\n記得\n:::\n\n```md\n:::tip\n```\n',
}

describe('RSS', () => {
  const xml = rssXml([sample])
  it('跳脫特殊字元、用絕對網址與 RFC 822 日期', () => {
    expect(xml).toContain('<title>A &amp; &lt;B&gt;</title>')
    expect(xml).toContain('<link>https://haolit.net/articles/a</link>')
    expect(xml).toContain('<pubDate>Thu, 02 Jan 2020 00:00:00 GMT</pubDate>')
  })
})

describe('llms.txt', () => {
  const text = llmsTxt(articles)
  it('H1、摘要，再依主題列出每篇的 Markdown 版', () => {
    expect(text.startsWith('# HAO Lit\n\n> ')).toBe(true)
    expect(text.match(/\(https:\/\/haolit\.net\/articles\/[\w-]+\.md\)/g)).toHaveLength(articles.length)
    expect(text).toContain('## 前端')
    expect(text).toContain('## AI')
  })
  it('網站頁面（作品、關於我、聯絡）各有絕對網址與說明', () => {
    const withPages = llmsTxt(articles, [{ path: '/about', title: '關於我', summary: '經歷' }])
    expect(withPages).toContain('## 網站\n\n- [關於我](https://haolit.net/about): 經歷')
  })
  it('有作者介紹時放在最前面', () => {
    expect(llmsTxt(articles, [], '自我介紹')).toContain('\n\n## 作者\n\n自我介紹\n\n## ')
  })
})

describe('文章的 Markdown 版', () => {
  const md = articleMarkdown(sample)
  it('帶標題、作者、日期、網址與重點', () => {
    expect(md).toMatch(/^# A & <B>\n/)
    expect(md).toContain('https://haolit.net/articles/a')
    expect(md).toContain('2020-01-02')
    expect(md).toContain('## 重點\n\n- 一\n- 二')
  })
  it('圖片與站內連結改成絕對網址，提示框改成引言，程式碼區塊不動', () => {
    expect(md).toContain(
      '![圖](https://haolit.net/images/a.png) [站內](https://haolit.net/articles/b)',
    )
    expect(md).toContain('> **提示**\n> 記得')
    expect(md).toContain('```md\n:::tip\n```')
  })
})

describe('sitemap', () => {
  const entries = buildSitemap(articles, ['/', '/about'])
  const urls = entries.map((e) => e.url)
  it('含固定頁、全部文章、有文章的主題與標籤；不含搜尋頁', () => {
    expect(urls).toContain('https://haolit.net/about')
    expect(urls.filter((u) => /\/articles\/[\w-]+$/.test(u))).toHaveLength(articles.length)
    expect(urls).toContain('https://haolit.net/topics/backend')
    expect(urls).toContain('https://haolit.net/tags/docker')
    expect(urls).toContain('https://haolit.net/topics/ai')
    expect(urls.some((u) => u.includes('/search'))).toBe(false)
  })
  it('lastmod 是內容的日期：改過的用更新日，沒改過的用發佈日', () => {
    const lastmod = (slug: string) => entries.find((e) => e.url.endsWith(`/${slug}`))?.lastModified
    for (const a of getArticles()) expect(lastmod(a.slug), a.slug).toBe(a.updated ?? a.date)
    expect(lastmod('react-useeffect-dependencies')).toBe('2026-12-26')
  })
})

describe('robots.txt', () => {
  it('明確允許搜尋與 AI 爬蟲', () => {
    const { rules, sitemap } = robots()
    const agents = [rules].flat().flatMap((r) => r.userAgent ?? [])
    for (const bot of [
      '*',
      'Googlebot',
      'Bingbot',
      'OAI-SearchBot',
      'GPTBot',
      'ClaudeBot',
      'Claude-SearchBot',
      'PerplexityBot',
    ]) {
      expect(agents).toContain(bot)
    }
    for (const rule of [rules].flat()) expect(rule).not.toHaveProperty('disallow')
    expect(sitemap).toBe('https://haolit.net/sitemap.xml')
  })
})

describe('BlogPosting', () => {
  it('沒有另外修改時，dateModified 等於發佈日期', () => {
    expect(blogPostingJsonLd(sample)).toMatchObject({
      datePublished: '2020-01-02',
      dateModified: '2020-01-02',
      author: { '@type': 'Person', name: 'Eason' },
    })
  })
})
