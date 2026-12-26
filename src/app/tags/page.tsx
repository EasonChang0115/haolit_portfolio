import Link from 'next/link'
import PageTitle from '@/components/ui/PageTitle'
import { getTags } from '@/lib/articles'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '標籤',
  description: '依標籤瀏覽 Eason 的所有技術文章。',
  path: '/tags',
})

export default function TagsPage() {
  const tags = getTags()
  const most = Math.max(...tags.map((tag) => tag.articles.length))

  return (
    <div className="wrap pt-10 pb-20 md:pt-20 md:pb-36">
      <PageTitle thin="標" bold="籤" />
      {/* 文章越多的標籤，字越大。 */}
      <ul className="mt-12 flex flex-wrap items-baseline gap-x-8 gap-y-3 md:mt-20">
        {tags.map((tag) => {
          const share = tag.articles.length / most
          return (
            <li key={tag.slug}>
              <Link
                href={`/tags/${tag.slug}`}
                className="hover:text-accent inline-flex min-h-11 items-center"
                style={{
                  fontSize: Math.round(18 + share * 22),
                }}
              >
                {tag.name}
                <span className="text-soft ml-1 text-[14px] font-normal">{tag.articles.length} 篇</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
