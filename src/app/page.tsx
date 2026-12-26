import Link from 'next/link'
import HeroTitle from '@/components/home/HeroTitle'
import ShotWall from '@/components/home/ShotWall'
import WorkStage from '@/components/home/WorkStage'
import { Laptop, Phone, Tablet } from '@/components/layout/Devices'
import SectionLabel from '@/components/layout/SectionLabel'
import ServicesPanel from '@/components/layout/ServicesPanel'
import ParticleStage from '@/components/particles/ParticleStage'
import JsonLd from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import ParticleArt from '@/components/ui/ParticleArt'
import { INTRO, RESULTS, SPEEDUP } from '@/data/profile'
import { getWork, WORKS } from '@/data/works'
import { type Article, getArticles } from '@/lib/articles'
import { formatDate } from '@/lib/format'
import { personJsonLd, websiteJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'
import { TOPICS, topicByName } from '@/lib/topics'

export const metadata = pageMetadata({
  title: 'HAO Lit｜Eason 的作品與技術文章',
  description:
    '我是 Eason，資深軟體工程師，一直在研究怎麼把 AI 用進真正的產品。這裡有我做過的作品和技術文章。',
  path: '/',
})

const quietLink =
  'inline-flex min-h-11 items-center font-bold underline underline-offset-6 hover:text-accent'

/** 文章沒有照片，封面用主題的粒子圖；同一主題的第二篇起換顏色、角度和裁切。 */
const COVER_COLORS = ['pattern-go', 'swise', 'liangshishu', 'jundoupai']
const COVER_VIEWS = ['', '-rotate-6 scale-110', 'translate-x-[14%] rotate-6 scale-[1.35]', '-translate-x-[18%] scale-150']

function ArticleCard({
  article,
  index,
  repeat,
  side,
}: {
  article: Article
  index: number
  /** 前面已經有幾篇同主題的文章。 */
  repeat: number
  side?: boolean
}) {
  const topic = topicByName(article.topic).slug
  // 每個主題從不同的顏色開始。
  const color = COVER_COLORS[(TOPICS.findIndex((t) => t.slug === topic) + repeat) % COVER_COLORS.length]
  return (
    <article
      className={`group relative ${side ? 'grid items-center gap-6 md:grid-cols-2 md:gap-16' : ''}`}
    >
      <div
        data-work={color}
        className={`bg-tint relative aspect-[16/10] overflow-hidden ${side && index % 2 ? 'md:order-2' : ''}`}
      >
        <ParticleArt
          name={`topic-${topic}`}
          className={`absolute inset-[10%] ${COVER_VIEWS[repeat % COVER_VIEWS.length]}`}
        />
      </div>
      <div className={side ? '' : 'mt-5'}>
        <h3 className="text-[clamp(21px,2.2vw,28px)] leading-[1.5] font-bold">
          <Link
            href={`/articles/${article.slug}`}
            className="group-hover:text-accent after:absolute after:inset-0"
          >
            {article.title}
          </Link>
        </h3>
        <p className="text-soft mt-3 line-clamp-2 max-w-[32em] text-[16px]">{article.summary}</p>
        <p className="text-soft mt-2 text-[14px]">
          <time dateTime={article.date}>{formatDate(article.date)}</time>，{article.topic}
        </p>
      </div>
    </article>
  )
}

export default function Home() {
  const articles = getArticles().slice(0, 4)
  const repeats = articles.map((a, i) => articles.slice(0, i).filter((b) => b.topic === a.topic).length)

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={personJsonLd()} />

      {/* 首屏：標題是真文字、先出現；3D 粒子之後才載入。touch-pan-y 讓手指仍可捲動頁面。 */}
      <section
        data-hero
        className="relative flex h-[max(660px,min(100svh,980px))] touch-pan-y flex-col overflow-hidden"
      >
        <ParticleStage
          shape="hao"
          pose="hero"
          intro
          label="粒子組成的立體 HAO"
          className="relative mx-[var(--gutter)] mt-24 mb-6 min-h-[220px] flex-1"
        />
        <div className="wrap pointer-events-none relative flex flex-col items-start pb-10 md:pb-16">
          <HeroTitle />
          <p className="text-soft mt-5 max-w-[24em]">
            我是 Eason，資深軟體工程師，一直在研究怎麼把 AI 用進真正的產品。
          </p>
          <ButtonLink href="/contact" className="pointer-events-auto mt-6">
            聊聊你的案子
          </ButtonLink>
        </div>
      </section>

      <section
        className="wrap grid gap-16 py-24 md:py-32 lg:grid-cols-[5fr_6fr] lg:items-center"
        aria-labelledby="about-heading"
      >
        <div>
          <SectionLabel id="about-heading">我做過什麼</SectionLabel>
          <p className="mt-6 max-w-[30em]">{INTRO}</p>

          <p className="race mt-12">
            <strong>{SPEEDUP.from}</strong>
            <span>秒 → 不到</span>
            <strong className="text-accent">{SPEEDUP.to}</strong>
            <span>秒</span>
          </p>
          <p className="text-soft mt-4 max-w-[26em] text-[16px]">{SPEEDUP.text}</p>

          <ul className="mt-12 grid gap-8 sm:grid-cols-2">
            {RESULTS.map((result) => (
              <li key={result.title}>
                <h3 className="text-[21px] font-bold">{result.title}</h3>
                <p className="mt-2 text-[16px]">{result.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/about#experience" className={quietLink}>
              看完整經歷
            </Link>
          </p>
        </div>

        <div className="relative aspect-[5/4] w-full">
          <Laptop
            work={getWork('pattern-go')!}
            sizes="(min-width: 1024px) 45vw, 80vw"
            position="30% 50%"
            className="absolute top-0 left-0 w-[86%]"
          />
          <Tablet
            work={getWork('swise')!}
            sizes="(min-width: 1024px) 34vw, 60vw"
            position="85% 50%"
            className="absolute bottom-[4%] left-[18%] w-[58%]"
          />
          <Phone work={getWork('homary')!} className="absolute right-0 bottom-0 w-[21%] max-w-[170px]" />
        </div>
      </section>

      <section className="services-band" aria-labelledby="services-heading">
        <div className="wrap">
          <SectionLabel id="services-heading" className="mb-20">
            能幫你做什麼
          </SectionLabel>
          <ServicesPanel />
          <p className="mt-8">
            <Link href="/services" className={quietLink}>
              看合作方式
            </Link>
          </p>
        </div>
      </section>

      <section className="pt-24 md:pt-32" aria-labelledby="works-heading">
        <div className="wrap">
          <SectionLabel id="works-heading">作品</SectionLabel>
        </div>
        <WorkStage works={WORKS} />
        <ShotWall works={WORKS} />
        <p className="wrap pt-4">
          <Link href="/projects" className={quietLink}>
            看全部作品和畫面
          </Link>
        </p>
      </section>

      <section className="wrap py-28 text-center md:py-44" aria-label="我怎麼看 AI 和做產品">
        <p className="mx-auto max-w-[30em] text-[clamp(21px,2.4vw,30px)] leading-[2]">
          我一直在研究怎麼<strong>把 AI 用進真正的產品</strong>
          。現在用在每天有人在用的搜尋和問答上。我在意的是結果：網站開得夠快、搜尋找得到答案、後面接手的人看得懂。
        </p>
      </section>

      <section className="wrap pb-24 md:pb-36" aria-labelledby="articles-heading">
        <SectionLabel id="articles-heading">最近的文章</SectionLabel>
        <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-8">
          {articles.slice(0, 2).map((article, i) => (
            <ArticleCard key={article.slug} article={article} index={i} repeat={repeats[i]} />
          ))}
        </div>
        <div className="mt-20 space-y-16 md:mt-32 md:space-y-24">
          {articles.slice(2).map((article, i) => (
            <div key={article.slug} className={i % 2 ? 'md:ml-[10%]' : 'md:mr-[10%]'}>
              <ArticleCard article={article} index={i + 2} repeat={repeats[i + 2]} side />
            </div>
          ))}
        </div>
        <p className="mt-10">
          <Link href="/articles" className={quietLink}>
            看全部文章
          </Link>
        </p>
      </section>
    </>
  )
}
