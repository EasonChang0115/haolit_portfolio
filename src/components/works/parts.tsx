/** 作品詳細頁共用的區塊。版面順序和特色互動由各頁自己排。 */
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import ParticleStage from '@/components/particles/ParticleStage'
import ParticleArt from '@/components/ui/ParticleArt'
import AppCover from '@/components/works/AppCover'
import { nextWork, shortName, type Work } from '@/data/works'
import type { ShapeName } from '@/lib/shapes'

/** 作品名稱的大標題：前半細、後半粗。 */
export function WorkName({ work }: { work: Work }) {
  const { thin, bold, rest } = work.title
  return (
    <h1>
      <span className="work-title">
        <span className="thin">{thin}</span>
        {bold}
      </span>
      {rest ? <span className="block text-[clamp(20px,3vw,34px)] font-medium">{` ${rest}`}</span> : null}
    </h1>
  )
}

export function Intro({ work }: { work: Work }) {
  return (
    <>
      <p className="text-soft text-[14px]">
        <Link href="/projects" className="hover:text-work pointer-events-auto inline-flex min-h-11 items-center">
          作品
        </Link>
      </p>
      <WorkName work={work} />
      <p className="mt-3 max-w-[32em]">{work.intro}</p>
    </>
  )
}

/** 粒子大開場。 */
export function WorkHero({ work }: { work: Work }) {
  return (
    <header
      data-hero
      className="relative flex h-[max(660px,min(100svh,940px))] touch-pan-y flex-col overflow-hidden"
    >
      <ParticleStage
        shape={work.slug as ShapeName}
        label={`粒子組成的圖形，代表 ${shortName(work)}`}
        className="relative mx-6 mt-28 mb-4 min-h-[240px] flex-1 md:mx-[var(--gutter)] md:mt-32"
      />
      <div className="wrap pointer-events-none relative pb-8">
        <Intro work={work} />
      </div>
    </header>
  )
}

/** 負責、公司、技術、狀態與連結。`side` 是直排。 */
export function Facts({ work, side = false }: { work: Work; side?: boolean }) {
  const links = [
    ...(work.website ? [{ label: '官方網站', href: work.website }] : []),
    ...(work.link ? [work.link] : []),
  ]
  const facts = [
    { label: '負責', value: work.role },
    { label: '公司', value: work.company },
    { label: '技術', value: work.tech },
    { label: '狀態', value: work.ended ?? work.status },
  ].filter((fact) => fact.value)

  return (
    <dl
      className={
        side ? 'flex flex-col gap-6' : 'grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]'
      }
    >
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className="text-soft text-[14px]">{fact.label}</dt>
          <dd className="font-medium">{fact.value}</dd>
        </div>
      ))}
      {links.length ? (
        <div>
          <dt className="text-soft text-[14px]">連結</dt>
          <dd className="flex flex-col items-start font-medium">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-work inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {link.label}
                <span className="sr-only">（開新分頁）</span>
              </a>
            ))}
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

/** 段落大標。分兩半傳入，換行才不會斷在詞中間。 */
export function Headline({
  thin,
  bold,
  className = '',
  id,
}: {
  thin: string
  bold: string
  className?: string
  id?: string
}) {
  return (
    <h2 id={id} className={`type-section ${className}`}>
      <span className="inline-block">{thin}</span>
      <span className="inline-block">{bold}</span>
    </h2>
  )
}

const STORY_LABELS = { problem: '問題', approach: '做法', result: '結果', gain: '收穫' } as const

export type StoryPart = keyof typeof STORY_LABELS

/** 故事的其中幾段：小標在左、內文在右。 */
export function Story({ work, parts }: { work: Work; parts: StoryPart[] }) {
  return (
    <div className="space-y-14">
      {parts.map((part) => {
        const text = work.story?.[part]
        if (!text) return null
        return (
          <div key={part} className="grid gap-3 md:grid-cols-[4fr_7fr] md:gap-10">
            <h3 className="text-[22px] font-black">{STORY_LABELS[part]}</h3>
            <div className="max-w-[34em] space-y-4">
              {[text].flat().map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** 「它能做什麼」。 */
export function Features({ work, className = '' }: { work: Work; className?: string }) {
  return (
    <section className={className}>
      <h2 className="text-[22px] font-black">它能做什麼</h2>
      <p className="mt-3 max-w-[30em] text-[clamp(18px,1.6vw,21px)] leading-[1.9]">
        {work.features}
      </p>
    </section>
  )
}

/** 貼邊的滿版截圖，只給原圖夠大的作品用。 */
export function FullShot({ work }: { work: Work }) {
  const { cover } = work
  return (
    <figure className="bg-tint">
      <Image
        src={cover.src}
        width={cover.width}
        height={cover.height}
        alt={cover.alt}
        sizes="100vw"
        className="mx-auto h-auto w-full"
        style={{ maxWidth: cover.width }}
      />
      <figcaption className="wrap text-soft bg-paper pt-2 text-[14px]">實際的產品畫面</figcaption>
    </figure>
  )
}

/** 產品的真實截圖：完整顯示、不超過原圖寬度。 */
export function Shot({
  work,
  className = '',
  caption = true,
}: {
  work: Work
  className?: string
  caption?: boolean
}) {
  const { cover } = work
  return (
    <figure className={className} style={{ maxWidth: cover.maxWidth ?? (cover.app ? 1800 : cover.width) }}>
      {cover.app ? (
        <AppCover images={cover.app} />
      ) : (
        <Image
          src={cover.src}
          width={cover.width}
          height={cover.height}
          alt={cover.alt}
          sizes={`(min-width: ${cover.maxWidth ?? 1200}px) ${cover.maxWidth ?? 1200}px, 100vw`}
          className="border-line h-auto w-full rounded-lg border"
        />
      )}
      {caption ? (
        <figcaption className="text-soft mt-2 text-[14px]">實際的產品畫面</figcaption>
      ) : null}
    </figure>
  )
}

export function NextWork({ work }: { work: Work }) {
  const next = nextWork(work.slug)
  return (
    <nav aria-label="下一件作品" className="border-line border-t">
      <Link
        href={`/projects/${next.slug}`}
        data-work={next.slug}
        className="wrap group grid items-center gap-4 py-14 md:grid-cols-[1fr_300px] md:py-20"
      >
        <span>
          <span className="text-soft block">下一件作品</span>
          <span className="type-section group-hover:text-work block">{shortName(next)}</span>
          <span className="block max-w-[24em]">{next.summary}</span>
        </span>
        <ParticleArt name={next.slug} className="h-40 w-full md:h-52" />
      </Link>
    </nav>
  )
}

/** 一段內容的外距。 */
export const Band = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <section className={`wrap py-14 md:py-24 ${className}`}>{children}</section>
)
