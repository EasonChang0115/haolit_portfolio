import { describe, expect, it } from 'vitest'
import legacy from '@/data/legacy.json'
import { getArticles } from '@/lib/articles'
import { buildRedirects } from '@/lib/redirects'

const articles = getArticles()
const rules = buildRedirects(articles)
const rule = (source: string) => rules.find((r) => r.source === source)

describe('舊網址轉址', () => {
  it('清單涵蓋 67 篇，網址不重複', () => {
    expect(legacy.articles).toHaveLength(67)
    expect(new Set(legacy.articles.map((e) => e.path)).size).toBe(67)
    for (const { path } of legacy.articles) {
      expect(path).toMatch(
        /^\/blogs\/(frontEnd|backEnd|algorithm|other)\/\d{4}\/\d{8}(_\d)?\.html$/,
      )
    }
  })

  it('31 篇永久轉到新文章', () => {
    const moved = legacy.articles.map((e) => rule(e.path)!).filter((r) => r.permanent)
    expect(moved).toHaveLength(31)
    expect(rule('/blogs/frontEnd/2019/20190514_1.html')).toEqual({
      source: '/blogs/frontEnd/2019/20190514_1.html',
      destination: '/articles/js-execution-context',
      permanent: true,
    })
  })

  it('其餘 36 篇暫時轉到主題頁', () => {
    const pending = legacy.articles.map((e) => rule(e.path)!).filter((r) => !r.permanent)
    expect(pending).toHaveLength(36)
    for (const r of pending)
      expect(r.destination).toMatch(/^\/(articles|topics\/(frontend|backend|algorithm|other))$/)
    // AI 主題還沒有文章，不顯示空主題頁
    expect(rule('/blogs/frontEnd/2024/20240130_1.html')?.destination).toBe('/articles')
    expect(rule('/blogs/backEnd/2019/20191210_1.html')?.destination).toBe('/topics/backend')
  })

  it('og:url 用過的另一個網址跟著同一篇走', () => {
    expect(rule('/blogs/frontEnd/2019/20190603.html')?.destination).toBe(
      '/articles/js-creating-objects',
    )
    expect(rule('/blogs/frontEnd/2021/20211022_1.html')?.destination).toBe('/topics/frontend')
  })

  it('分類、標籤、時間軸、關於與 RSS', () => {
    expect(rule('/categories/BackEnd')?.destination).toBe('/topics/backend')
    expect(rule('/categories/DesignPattern')?.destination).toBe('/topics/other')
    expect(rule('/categories')?.destination).toBe('/articles')
    expect(rule('/tag/javascript')).toMatchObject({
      destination: '/tags/javascript',
      permanent: true,
    })
    expect(rule('/tag/preformance')?.destination).toBe('/tags/performance')
    expect(rule('/tag/hex')?.destination).toBe('/tags/hexschool')
    expect(rule('/tag/security')).toMatchObject({ destination: '/tags', permanent: false })
    expect(rule('/tag')?.destination).toBe('/tags')
    expect(rule('/timeline')).toMatchObject({ destination: '/archive', permanent: true })
    expect(rule('/blogs/about.html')?.destination).toBe('/about')
    expect(rule('/feed.xml')?.destination).toBe('/rss.xml')
  })

  it('改名的作品永久轉到新網址', () => {
    expect(rule('/projects/homeri')).toMatchObject({
      destination: '/projects/homary',
      permanent: true,
    })
  })

  it('來源不重複（不分大小寫），也不會互相串接成迴圈', () => {
    const sources = rules.map((r) => r.source.toLowerCase())
    expect(new Set(sources).size).toBe(sources.length)
    for (const r of rules) expect(sources).not.toContain(r.destination.toLowerCase())
  })

  it('文章搬進來後自動改成永久轉址', () => {
    const [first] = buildRedirects([])
    expect(first.permanent).toBe(false)
  })
})
