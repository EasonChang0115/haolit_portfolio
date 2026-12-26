import Link from 'next/link'
import { TagLink } from '@/components/ui/Tag'
import { type Article, getArticlesByTopic } from '@/lib/articles'
import { TOPICS, type TopicSlug } from '@/lib/topics'
import MoreList from './MoreList'
import { articleRows } from './Rows'

/** 有文章的主題才顯示。 */
export const activeTopics = () => TOPICS.filter((t) => getArticlesByTopic(t.slug).length > 0)

/** 文章列表版面：列表、主題、標籤共用。 */
export default function ArticleIndex({
  title,
  topic,
  all = false,
  articles,
}: {
  title: string
  topic?: TopicSlug
  all?: boolean
  articles: Article[]
}) {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <h1 className="type-page">{title}</h1>
      <nav aria-label="文章主題" className="mt-7 md:mt-10">
        <ul className="flex flex-wrap gap-2">
          <li>
            <TagLink href="/articles" selected={all}>
              全部
            </TagLink>
          </li>
          {activeTopics().map((t) => (
            <li key={t.slug}>
              <TagLink href={`/topics/${t.slug}`} selected={t.slug === topic}>
                {t.name}
              </TagLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-7 md:mt-10">
        <MoreList count={articles.length}>{articleRows(articles)}</MoreList>
      </div>
      {all ? (
        <p className="type-ui mt-8 flex gap-6">
          <Link href="/archive" className="text-accent underline underline-offset-4">
            依時間軸瀏覽
          </Link>
          <Link href="/tags" className="text-accent underline underline-offset-4">
            依標籤瀏覽
          </Link>
        </p>
      ) : null}
    </div>
  )
}
