import { ArticleRow } from '@/components/ui/ArticleRow'
import type { Article } from '@/lib/articles'

export function articleRows(articles: Article[], { summary = true, heading = 'h2' as 'h2' | 'h3' } = {}) {
  return articles.map((a) => (
    <ArticleRow
      key={a.slug}
      href={`/articles/${a.slug}`}
      title={a.title}
      summary={summary ? a.summary : undefined}
      date={a.date}
      topic={a.topic}
      heading={heading}
    />
  ))
}
