import HeroParticles from '@/components/home/HeroParticles'
import JsonLd from '@/components/seo/JsonLd'
import { ArticleList, ArticleRow } from '@/components/ui/ArticleRow'
import { ButtonLink } from '@/components/ui/Button'
import WorkList from '@/components/works/WorkList'
import { WORKS } from '@/data/works'
import { getArticles } from '@/lib/articles'
import { personJsonLd, websiteJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'HAO Lit｜Eason 的作品與技術文章',
  description:
    '我是 Eason，資深軟體工程師，一直在研究怎麼把 AI 用進真正的產品。這裡有我做過的作品和技術文章。',
  path: '/',
})

export default function Home() {
  const articles = getArticles().slice(0, 4)

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={personJsonLd()} />

      {/* 首屏：標題是真文字、先出現；3D 粒子之後才載入。touch-pan-y 讓手指仍可捲動頁面。 */}
      <section className="relative flex min-h-[560px] touch-pan-y flex-col overflow-hidden md:min-h-[800px]">
        <HeroParticles />
        <div className="wrap pointer-events-none relative flex flex-col items-start gap-4 pt-8 md:gap-5 md:pt-9">
          <h1 className="type-hero">
            放心交給我，
            <br />
            我把它做出來。
          </h1>
          <p className="type-body text-soft max-w-[560px]">
            我是 Eason，資深軟體工程師，一直在研究怎麼把 AI 用進真正的產品。
          </p>
          <ButtonLink href="/contact" className="pointer-events-auto">
            聊聊你的案子
          </ButtonLink>
        </div>
      </section>

      <section className="wrap pt-14 pb-14 md:pt-24 md:pb-30" aria-labelledby="works-heading">
        <h2 id="works-heading" className="type-section mb-7 md:mb-12">
          作品
        </h2>
        <WorkList works={WORKS.slice(0, 4)} heading="h3" mobileLimit={3} />
        <ButtonLink href="/projects" variant="secondary" className="mt-7 md:mt-12">
          看全部作品
        </ButtonLink>
      </section>

      <section className="wrap pt-2 pb-16 md:pt-6 md:pb-30" aria-labelledby="articles-heading">
        <h2 id="articles-heading" className="type-section mb-6 md:mb-9">
          最近的文章
        </h2>
        <ArticleList>
          {articles.map((article) => (
            <ArticleRow
              key={article.slug}
              href={`/articles/${article.slug}`}
              title={article.title}
              summary={article.summary}
              date={article.date}
              topic={article.topic}
            />
          ))}
        </ArticleList>
        <ButtonLink href="/articles" variant="secondary" className="mt-6 md:mt-9">
          看全部文章
        </ButtonLink>
      </section>
    </>
  )
}
