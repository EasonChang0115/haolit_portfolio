import type { Article } from './articles'
import { absoluteUrl } from './site'
import { tagSlug } from './tags'
import { topicByName } from './topics'

/** lastModified 一律取自內容日期；固定頁面沒有可靠的日期就不填。 */
export function buildSitemap(articles: Article[], staticPaths: string[]) {
  const latest = new Map<string, string>()
  const add = (path: string, date: string) => {
    if (date > (latest.get(path) ?? '')) latest.set(path, date)
  }
  for (const a of articles) {
    const date = a.updated ?? a.date
    add(`/articles/${a.slug}`, date)
    add('/articles', date)
    add(`/topics/${topicByName(a.topic).slug}`, date)
    add('/tags', date)
    for (const tag of a.tags) add(`/tags/${tagSlug(tag)}`, date)
  }
  return [
    ...staticPaths.map((path) => ({ url: absoluteUrl(path) })),
    ...[...latest].map(([path, lastModified]) => ({ url: absoluteUrl(path), lastModified })),
  ] as { url: string; lastModified?: string }[]
}
