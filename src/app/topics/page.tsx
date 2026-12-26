import Link from 'next/link'
import { activeTopics } from '@/components/article/ArticleIndex'
import JsonLd from '@/components/seo/JsonLd'
import { getArticlesByTopic } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'
import PageTitle from '@/components/ui/PageTitle'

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
      <PageTitle thin="主" bold="題" />
      <ul className="mt-12 space-y-10 md:mt-16">
        {activeTopics().map((topic, i) => (
          <li key={topic.slug} className={i % 2 ? 'text-right' : ''}>
            <h2 className="type-section">
              <Link href={`/topics/${topic.slug}`} className="hover:text-accent">
                {topic.name}
              </Link>
            </h2>
            <p className="text-soft">{getArticlesByTopic(topic.slug).length} 篇文章</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
