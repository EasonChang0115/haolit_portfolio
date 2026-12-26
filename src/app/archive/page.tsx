import JsonLd from '@/components/seo/JsonLd'
import { ArticleList, ArticleRow } from '@/components/ui/ArticleRow'
import { getArticles } from '@/lib/articles'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '時間軸',
  description: 'Eason 的技術文章，依發佈年份排列。',
  path: '/archive',
})

export default function ArchivePage() {
  const articles = getArticles()
  // 文章已經是新到舊，分組後年份和組內順序都維持。
  const years = Map.groupBy(articles, (article) => article.date.slice(0, 4))

  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '時間軸', path: '/archive' },
        ])}
      />
      <h1 className="type-page">時間軸</h1>
      <p className="type-body text-soft mt-5 md:mt-7">
        全部 {articles.length} 篇文章，依發佈年份排列。
      </p>

      {[...years].map(([year, list]) => (
        <section
          key={year}
          aria-labelledby={`year-${year}`}
          className="mt-12 grid gap-5 md:mt-19 lg:grid-cols-[280px_minmax(0,848px)] lg:gap-30"
        >
          <h2 id={`year-${year}`} className="type-section lg:pt-4">
            {year} 年
          </h2>
          <ArticleList>
            {list.map((article) => (
              <ArticleRow
                key={article.slug}
                href={`/articles/${article.slug}`}
                title={article.title}
                date={article.date}
                topic={article.topic}
              />
            ))}
          </ArticleList>
        </section>
      ))}
    </div>
  )
}
