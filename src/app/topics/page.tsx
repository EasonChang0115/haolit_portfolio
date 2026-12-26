import Link from 'next/link'
import { activeTopics } from '@/components/article/ArticleIndex'
import JsonLd from '@/components/seo/JsonLd'
import { getArticlesByTopic } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '主題',
  description: '依主題瀏覽 Eason 的技術文章。',
  path: '/topics',
})

export default function TopicsPage() {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '主題', path: '/topics' },
        ])}
      />
      <h1 className="type-page">主題</h1>
      <ul className="mt-7 md:mt-10">
        {activeTopics().map((topic) => (
          <li key={topic.slug} className="group border-line relative border-t py-6">
            <h2 className="type-title">
              <Link
                href={`/topics/${topic.slug}`}
                className="group-hover:text-accent transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-[-3px] focus-visible:after:outline-[var(--accent)]"
              >
                {topic.name}
              </Link>
            </h2>
            <p className="type-meta text-soft mt-2">
              {getArticlesByTopic(topic.slug).length} 篇文章
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
