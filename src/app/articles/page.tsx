import ArticleIndex from '@/components/article/ArticleIndex'
import JsonLd from '@/components/seo/JsonLd'
import { getArticles } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '文章',
  description: 'Eason 的技術筆記：JavaScript、React、瀏覽器、設計模式、Docker 與演算法。',
  path: '/articles',
})

export default function ArticlesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '文章', path: '/articles' },
        ])}
      />
      <ArticleIndex thin="寫下的" bold="文章" all articles={getArticles()} />
    </>
  )
}
