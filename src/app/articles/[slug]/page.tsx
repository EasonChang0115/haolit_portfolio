import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from '@/components/article/Article.module.css'
import { articleRows } from '@/components/article/Rows'
import JsonLd from '@/components/seo/JsonLd'
import { ArticleList } from '@/components/ui/ArticleRow'
import { TagLink } from '@/components/ui/Tag'
import TocSpy from '@/components/article/TocSpy'
import { PHOTO } from '@/data/profile'
import { getArticle, getArticles } from '@/lib/articles'
import { formatDate } from '@/lib/format'
import { blogPostingJsonLd, breadcrumbJsonLd } from '@/lib/jsonld'
import { renderMarkdown } from '@/lib/markdown'
import { relatedArticles } from '@/lib/related'
import { pageMetadata, site } from '@/lib/site'
import { tagSlug } from '@/lib/tags'
import { topicByName } from '@/lib/topics'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }))

const find = async ({ params }: Props) => getArticle((await params).slug) ?? notFound()

export async function generateMetadata(props: Props) {
  const article = await find(props)
  return pageMetadata({
    title: article.title,
    description: article.summary,
    path: `/articles/${article.slug}`,
    article: {
      published: article.date,
      modified: article.updated ?? article.date,
      tags: article.tags,
    },
  })
}

export default async function ArticlePage(props: Props) {
  const article = await find(props)
  const { html, toc } = await renderMarkdown(article.body)
  const topic = topicByName(article.topic)
  const related = relatedArticles(article, getArticles())
  const sections = article.faq ? [...toc, { id: 'faq', text: '常見問題', depth: 2 }] : toc
  const crumbs = [
    { name: '首頁', path: '/' },
    { name: '文章', path: '/articles' },
    { name: topic.name, path: `/topics/${topic.slug}` },
  ]

  return (
    <article className="wrap pt-6 pb-16 md:pt-14 md:pb-28">
      <JsonLd data={blogPostingJsonLd(article)} />
      <JsonLd
        data={breadcrumbJsonLd([
          ...crumbs,
          { name: article.title, path: `/articles/${article.slug}` },
        ])}
      />
      <nav aria-label="麵包屑" className="type-meta text-soft">
        <Link href="/articles" className="hover:text-accent">
          文章
        </Link>
        {' / '}
        <Link href={`/topics/${topic.slug}`} className="hover:text-accent">
          {topic.name}
        </Link>
      </nav>
      <header className="mt-4 max-w-[1080px] md:mt-5">
        <h1 className="type-page">{article.title}</h1>
        <p className="type-meta text-soft mt-4 md:mt-5">
          {site.author.name}，<time dateTime={article.date}>{formatDate(article.date)}</time>
          {article.updated && article.updated !== article.date ? (
            <>
              ，更新於 <time dateTime={article.updated}>{formatDate(article.updated)}</time>
            </>
          ) : null}
        </p>
      </header>

      <div className={styles.layout}>
        {sections.length ? (
          <nav aria-labelledby="toc-title" className={`${styles.toc} type-meta`}>
            <TocSpy ids={sections.map((item) => item.id)} />
            <p id="toc-title" className="mb-2 font-bold">
              這篇文章
            </p>
            <ul>
              {sections.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={item.depth === 3 ? styles.sub : undefined}>
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className={styles.main}>
          <section aria-labelledby="points-title" className={styles.points}>
            <h2 id="points-title" className="type-title">
              重點
            </h2>
            <ul className="type-body mt-2.5 space-y-2.5">
              {article.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>

          <div
            className={`${styles.prose} type-long`}
            // 內容是 repo 裡自己的 Markdown，不含外部輸入。
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {article.faq ? (
            <section aria-labelledby="faq" className={`${styles.faq} mt-7`}>
              <h2 id="faq" className="type-section mb-5 scroll-mt-6">
                常見問題
              </h2>
              {article.faq.map((item) => (
                <div key={item.q}>
                  <h3 className="type-title">{item.q}</h3>
                  <p className="type-body text-soft mt-2">{item.a}</p>
                </div>
              ))}
            </section>
          ) : null}

          <footer className="mt-12">
            <ul aria-label="標籤" className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <li key={tag}>
                  <TagLink href={`/tags/${tagSlug(tag)}`}>{tag}</TagLink>
                </li>
              ))}
            </ul>
            <div className="border-line mt-7 flex items-start gap-4 border-t pt-7">
              {PHOTO ? (
                <Image
                  src={PHOTO.src}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-full object-cover"
                />
              ) : null}
              <div>
                <p className="type-ui font-bold">{site.author.name}</p>
                <p className="type-meta text-soft mt-1">{site.author.bio}</p>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {related.length ? (
        <section aria-labelledby="related-title" className="mt-14 md:mt-28">
          <h2 id="related-title" className="type-section mb-6">
            接著看
          </h2>
          <ArticleList>{articleRows(related, { summary: false, heading: 'h3' })}</ArticleList>
        </section>
      ) : null}
    </article>
  )
}
