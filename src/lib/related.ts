import type { Article } from './articles'

export function relatedArticles(current: Article, all: Article[], limit = 2): Article[] {
  const distance = (a: Article) => Math.abs(Date.parse(a.date) - Date.parse(current.date))
  return all
    .filter((a) => a.slug !== current.slug)
    .map((article) => ({
      article,
      score:
        article.tags.filter((t) => current.tags.includes(t)).length * 2 +
        (article.topic === current.topic ? 1 : 0),
    }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || distance(a.article) - distance(b.article))
    .slice(0, limit)
    .map((hit) => hit.article)
}
