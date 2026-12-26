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

/** 去掉 Markdown 記號與空白，用來比對摘句是不是原文。 */
const plain = (value: string) =>
  value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?(span|br)\b[^>]*>/g, '')
    .replace(/^\s*>/gm, '')
    .replace(/[*`\\\s]/g, '')

describe('第一批文章', () => {
  it('共 31 篇，舊網址和清單一致', () => {
    expect(articles).toHaveLength(31)
    for (const article of articles) {
      const entry = legacy.articles.find((e) => e.path === article.legacyPath)
      expect(entry?.slug, article.slug).toBe(article.slug)
    }
  })

  it.each(articles.map((a) => [a.slug, a] as const))('%s', async (_, article) => {
    // 重點與常見問題的答案只能摘自內文
    const body = plain(article.body)
    for (const quote of [...article.keyPoints, ...(article.faq ?? []).map((f) => f.a)]) {
      expect(body, quote).toContain(plain(quote))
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
