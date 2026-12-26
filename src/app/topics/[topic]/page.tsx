import { notFound } from 'next/navigation'
import ArticleIndex, { activeTopics } from '@/components/article/ArticleIndex'
import JsonLd from '@/components/seo/JsonLd'
import { getArticlesByTopic } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ topic: string }> }

export const dynamicParams = false
export const generateStaticParams = () => activeTopics().map((t) => ({ topic: t.slug }))

const find = async ({ params }: Props) => {
  const { topic } = await params
  return activeTopics().find((t) => t.slug === topic) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const topic = await find(props)
  return pageMetadata({
    title: `${topic.name}文章`,
    description: `Eason 寫的${topic.name}文章，共 ${getArticlesByTopic(topic.slug).length} 篇。`,
    path: `/topics/${topic.slug}`,
  })
}

export default async function TopicPage(props: Props) {
  const topic = await find(props)
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '文章', path: '/articles' },
          { name: topic.name, path: `/topics/${topic.slug}` },
        ])}
      />
      <ArticleIndex
        thin={topic.name} bold="文章"
        topic={topic.slug}
        articles={getArticlesByTopic(topic.slug)}
      />
    </>
  )
}
