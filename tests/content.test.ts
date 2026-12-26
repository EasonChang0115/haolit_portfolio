import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import legacy from '@/data/legacy.json'
import { getArticles } from '@/lib/articles'
import { renderMarkdown } from '@/lib/markdown'

const articles = getArticles()

/** 拿掉程式碼區塊與行內程式碼，只檢查內文。 */
const prose = (body: string) =>
  body.replace(/^\s*(```+)[\s\S]*?^\s*\1`*\s*$/gm, '').replace(/`[^`\n]*`/g, '')

describe('文章', () => {
  it('舊文章共 67 篇，舊網址和清單一致', () => {
    const migrated = articles.filter((a) => a.legacyPath)
    expect(migrated).toHaveLength(67)
    for (const article of migrated) {
      const entry = legacy.articles.find((e) => e.path === article.legacyPath)
      expect(entry?.slug, article.slug).toBe(article.slug)
    }
  })

  it.each(articles.map((a) => [a.slug, a] as const))('%s', async (_, article) => {
    // 重點與常見問題會單獨出現（頁首、搜尋、LLM），每一句都要完整
    for (const line of [...article.keyPoints, ...(article.faq ?? []).map((f) => f.a)]) {
      expect(line).toMatch(/[。！？]」?$/)
    }

    const text = prose(article.body)
    expect(text).not.toMatch(/<!--\s*more|^\s*::: |^# /m)
    expect(text).not.toMatch(/haolit\.cc|hoalit\.cc|\/articles\/javascript\//)

    const { html } = await renderMarkdown(article.body)
    for (const img of html.match(/<img[^>]*>/g) ?? []) {
      const src = /src="([^"]*)"/.exec(img)![1]
      expect(src).toMatch(/^\/images\/posts\//)
      expect(existsSync(path.join('public', src)), src).toBe(true)
      expect(img, src).toMatch(/alt="[^"]{4,}"/)
    }
    // 站內連結指到存在的文章與標題
    for (const [, slug, anchor] of html.matchAll(/href="\/articles\/([\w-]+)(?:#([^"]+))?"/g)) {
      const target = articles.find((a) => a.slug === slug)
      expect(target, slug).toBeDefined()
      if (anchor) {
        const { html: targetHtml } = await renderMarkdown(target!.body)
        expect(targetHtml).toContain(`id="${decodeURIComponent(anchor)}"`)
      }
    }
  })
})
