import legacy from '../data/legacy.json'
import { tagSlug } from './tags'
import { type TopicName, topicByName } from './topics'

export interface RedirectRule {
  source: string
  destination: string
  permanent: boolean
}

/** 舊標籤裡的拼字修正，和文章搬移時一致。 */
const RENAMED_TAGS: Record<string, string> = {
  preformance: 'performance',
  priciple: 'principle',
  hex: '六角學院',
}

/**
 * 由 src/data/legacy.json 產生轉址規則。結果不綁定任何平台，
 * 之後要輸出成 CloudFront 或其他格式，從這裡轉換即可。
 */
export function buildRedirects(
  published: { slug: string; tags: string[]; topic: TopicName }[],
): RedirectRule[] {
  const slugs = new Set(published.map((a) => a.slug))
  const tags = new Set(published.flatMap((a) => a.tags.map(tagSlug)))
  const topics = new Set<string>(published.map((a) => topicByName(a.topic).slug))
  const permanent = (source: string, destination: string) => ({
    source,
    destination,
    permanent: true,
  })

  const articles = legacy.articles.flatMap((entry) => {
    const moved = slugs.has(entry.slug)
    return [entry.path, ...('aliases' in entry ? entry.aliases! : [])].map((source) => ({
      source,
      destination: moved
        ? `/articles/${entry.slug}`
        : topics.has(entry.topic)
          ? `/topics/${entry.topic}`
          : '/articles',
      permanent: moved,
    }))
  })

  const oldTags = new Map(legacy.tags.map((tag) => [tag.toLowerCase(), tag]))
  const tagRules = [...oldTags].map(([lower, tag]) => {
    const slug = tagSlug(RENAMED_TAGS[tag] ?? tag)
    return tags.has(slug)
      ? permanent(`/tag/${lower}`, `/tags/${slug}`)
      : { source: `/tag/${lower}`, destination: '/tags', permanent: false }
  })

  return [
    ...articles,
    ...Object.entries(legacy.categories).map(([name, topic]) =>
      permanent(`/categories/${name}`, `/topics/${topic}`),
    ),
    permanent('/categories', '/articles'),
    ...tagRules,
    permanent('/tag', '/tags'),
    permanent('/timeline', '/archive'),
    // 作品改名（舊站把 homary 拼成 homeri）。
    permanent('/projects/homeri', '/projects/homary'),
    permanent('/blogs/about.html', '/about'),
    ...['/feed.xml', '/atom.xml', '/rss'].map((source) => permanent(source, '/rss.xml')),
  ]
}
