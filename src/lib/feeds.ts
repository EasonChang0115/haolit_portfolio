import type { Article } from './articles'
import { absoluteUrl, site } from './site'
import { TOPICS } from './topics'

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function rssXml(articles: Article[]): string {
  const items = articles.map((a) => {
    const url = absoluteUrl(`/articles/${a.slug}`)
    return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
      <category>${escapeXml(a.topic)}</category>
      <description>${escapeXml(a.summary)}</description>
    </item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${site.name}</title>
    <link>${absoluteUrl('/')}</link>
    <description>${escapeXml(site.description)}</description>
    <language>${site.lang}</language>
    <atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`
}

export function llmsTxt(
  articles: Article[],
  pages: { path: string; title: string; summary: string }[] = [],
  author?: string,
): string {
  const sections = TOPICS.flatMap((topic) => {
    const list = articles.filter((a) => a.topic === topic.name)
    if (list.length === 0) return []
    const lines = list.map(
      (a) => `- [${a.title}](${absoluteUrl(`/articles/${a.slug}.md`)}): ${a.summary}`,
    )
    return [`## ${topic.name}\n\n${lines.join('\n')}`]
  })
  if (pages.length > 0) {
    const lines = pages.map((p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.summary}`)
    sections.unshift(`## 網站\n\n${lines.join('\n')}`)
  }
  if (author) sections.unshift(`## 作者\n\n${author}`)
  return `# ${site.name}\n\n> ${site.description}\n\n${sections.join('\n\n')}\n`
}

const CALLOUTS: Record<string, string> = { tip: '提示', warning: '注意', info: '補充' }

/** 給 LLM 與閱讀器用的純 Markdown 版。 */
export function articleMarkdown(article: Article): string {
  let fence: string | null = null
  let callout = false
  const body = article.body.split('\n').flatMap((line) => {
    const mark = /^\s*(```+|~~~+)(.*)$/.exec(line)
    if (fence) {
      if (mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = null
    } else if (mark) {
      fence = mark[1]
    } else {
      const open = /^\s*:::(tip|warning|info)\s*$/.exec(line)
      if (open) {
        callout = true
        return [`> **${CALLOUTS[open[1]]}**`]
      }
      if (callout && /^\s*:::\s*$/.test(line)) {
        callout = false
        return []
      }
      line = line.replace(/(\]\()(\/[^)\s]*)\)/g, (_, head, path) => `${head}${absoluteUrl(path)})`)
    }
    return [callout ? `> ${line}` : line]
  })

  const points = article.keyPoints.map((p) => `- ${p}`).join('\n')
  const faq = article.faq
    ? `\n## 常見問題\n\n${article.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n`
    : ''
  return `# ${article.title}

- 作者：${site.author.name}
- 發佈：${article.date}
- 更新：${article.updated ?? article.date}
- 網址：${absoluteUrl(`/articles/${article.slug}`)}

## 重點

${points}

${body.join('\n').trim()}
${faq}`
}
