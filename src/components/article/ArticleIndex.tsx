import Link from 'next/link'
import PageTitle from '@/components/ui/PageTitle'
import { type Article, getArticlesByTopic } from '@/lib/articles'
import { TOPICS, type TopicSlug } from '@/lib/topics'
import MoreList from './MoreList'
import { articleRows } from './Rows'

/** 有文章的主題才顯示。 */
export const activeTopics = () => TOPICS.filter((t) => getArticlesByTopic(t.slug).length > 0)

/** 文章列表版面：列表、主題、標籤共用。 */
export default function ArticleIndex({
  thin,
  bold,
  topic,
  all = false,
  articles,
}: {
  thin: string
  bold: string
  topic?: TopicSlug
  all?: boolean
  articles: Article[]
}) {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <PageTitle thin={thin} bold={bold} />
      <nav aria-label="文章主題" className="mt-8 md:mt-14">
        <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
          {[
            { href: '/articles', name: '全部', selected: all },
            ...activeTopics().map((t) => ({
              href: `/topics/${t.slug}`,
              name: t.name,
              selected: t.slug === topic,
            })),
          ].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.selected ? 'page' : undefined}
                className="hover:text-accent aria-[current=page]:text-accent inline-flex min-h-11 items-center text-[19px] aria-[current=page]:font-black"
              >
                {item.name}
              </Link>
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
