import { notFound } from 'next/navigation'
import ArticleIndex from '@/components/article/ArticleIndex'
import JsonLd from '@/components/seo/JsonLd'
import { getTags } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ tag: string }> }

export const dynamicParams = false
export const generateStaticParams = () => getTags().map((t) => ({ tag: t.slug }))

const find = async ({ params }: Props) => {
  const { tag } = await params
  return getTags().find((t) => t.slug === tag) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const tag = await find(props)
  return pageMetadata({
    title: `標籤：${tag.name}`,
    description: `標籤「${tag.name}」的文章，共 ${tag.articles.length} 篇。`,
    path: `/tags/${tag.slug}`,
  })
}

export default async function TagPage(props: Props) {
  const tag = await find(props)
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '標籤', path: '/tags' },
          { name: tag.name, path: `/tags/${tag.slug}` },
        ])}
      />
      <ArticleIndex thin="標籤：" bold={tag.name} articles={tag.articles} />
    </>
  )
}
