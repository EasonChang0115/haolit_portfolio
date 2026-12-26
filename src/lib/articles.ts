import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'
import { tagSlug } from './tags'
import { TOPICS, type TopicSlug, topicByName } from './topics'

const frontmatterSchema = z.strictObject({
  title: z.string().min(1),
  date: z.iso.date(),
  topic: z.enum(TOPICS.map((t) => t.name)),
  tags: z.array(z.string().min(1)).min(1),
  summary: z.string().min(1),
  /** 內容有實質修改時才填；沒填代表和發佈日期相同。 */
  updated: z.iso.date().optional(),
  /** 重點：只能摘自內文，content 測試會逐句比對。 */
  keyPoints: z.array(z.string().min(1)).min(2).max(3),
  /** 常見問題：只有文章真的回答了才填。 */
  faq: z.array(z.strictObject({ q: z.string().min(1), a: z.string().min(1) })).optional(),
  /** 舊網站搬來的文章才有。 */
  legacyPath: z.string().regex(/^\/blogs\/\w+\/\d{4}\/\d{8}(_\d+)?\.html$/).optional(),
})

export type Article = z.infer<typeof frontmatterSchema> & { slug: string; body: string }

export function parseArticle(slug: string, source: string): Article {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source)
  // YAML 的 core schema 不會把日期轉成 Date，日期維持字串。
  const result = frontmatterSchema.safeParse(match ? parse(match[1]) : undefined)
  if (!result.success) {
    throw new Error(`文章 ${slug} 的 frontmatter 不正確：\n${z.prettifyError(result.error)}`)
  }
  return { ...result.data, slug, body: source.slice(match![0].length) }
}

export const ARTICLES_DIR = path.join(process.cwd(), 'content/articles')

let cache: Article[] | undefined

/** 全部文章，新到舊。 */
export function getArticles(): Article[] {
  if (cache && process.env.NODE_ENV === 'production') return cache
  cache = readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) =>
      parseArticle(file.slice(0, -3), readFileSync(path.join(ARTICLES_DIR, file), 'utf8')),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  return cache
}

export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug)

export const getArticlesByTopic = (topic: TopicSlug) =>
  getArticles().filter((a) => topicByName(a.topic).slug === topic)

export function getTags() {
  const tags = new Map<string, { slug: string; name: string; articles: Article[] }>()
  for (const article of getArticles()) {
    for (const name of article.tags) {
      const slug = tagSlug(name)
      if (!tags.has(slug)) tags.set(slug, { slug, name, articles: [] })
      tags.get(slug)!.articles.push(article)
    }
  }
  return [...tags.values()].sort(
    (a, b) => b.articles.length - a.articles.length || a.slug.localeCompare(b.slug),
  )
}
