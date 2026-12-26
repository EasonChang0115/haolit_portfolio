import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/seo/JsonLd'
import { WorkCaption, WorkFrame } from '@/components/works/WorkList'
import { getWork, nextWork, WORKS } from '@/data/works'
import { breadcrumbJsonLd, creativeWorkJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const dynamicParams = false

export const generateStaticParams = () => WORKS.map(({ slug }) => ({ slug }))

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = getWork((await params).slug)
  if (!work) return {}
  return pageMetadata({
    title: work.name,
    description: work.ended ? `${work.intro}（${work.ended}）` : work.intro,
    path: `/projects/${work.slug}`,
  })
}

export default async function WorkPage({ params }: Props) {
  const work = getWork((await params).slug)
  if (!work) notFound()
  const next = nextWork(work.slug)
  const path = `/projects/${work.slug}`
  const facts = [
    { label: '負責', value: work.role },
    { label: '技術', value: work.tech },
    { label: '狀態', value: work.ended },
  ].filter((fact) => fact.value)

  return (
    <>
      <JsonLd
        data={creativeWorkJsonLd({
          name: work.name,
          description: work.intro,
          path,
          url: work.link?.href,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '作品', path: '/projects' },
          { name: work.name, path },
        ])}
      />

      <article>
        <header className="wrap pt-8 pb-8 md:pt-16 md:pb-16">
          <p className="type-ui text-soft">
            <Link href="/projects" className="hover:text-accent rounded-sm py-1">
              作品
            </Link>
          </p>
          <h1 className="type-page mt-3.5 md:mt-4.5">{work.name}</h1>
          <p className="type-body text-soft mt-3.5 max-w-[640px] md:mt-4.5">{work.intro}</p>
        </header>

        <div className="wrap">
          <WorkFrame slug={work.slug} className="h-80 md:h-[640px]" artClass="size-[220px] md:size-[420px]" />
        </div>

        <div className="wrap grid gap-9 pt-9 pb-14 md:pt-20 md:pb-28 lg:grid-cols-[280px_minmax(0,848px)] lg:gap-30">
          <dl className="flex flex-col gap-4.5 self-start md:gap-5.5">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="type-ui text-soft">{fact.label}</dt>
                <dd className="type-ui mt-1 font-medium">{fact.value}</dd>
              </div>
            ))}
            {work.link ? (
              <div>
                <dt className="type-ui text-soft">連結</dt>
                <dd className="type-ui mt-1 font-medium">
                  <a
                    href={work.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent rounded-sm underline underline-offset-4"
                  >
                    {work.link.label}
                    <span className="sr-only">（開新分頁）</span>
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>

          <div>
            <h2 className="type-section">它能做什麼</h2>
            <p className="type-body mt-5 md:mt-6">{work.features}</p>

            {work.story ? (
              <>
                <h2 className="type-section mt-6">我做了什麼</h2>
                {work.story.map((paragraph) => (
                  <p key={paragraph} className="type-body mt-6">
                    {paragraph}
                  </p>
                ))}
              </>
            ) : null}

            {work.screenshots?.map((shot) => (
              <Image
                key={shot.src}
                {...shot}
                alt={shot.alt}
                sizes="(min-width: 1024px) 848px, 100vw"
                className="mt-6 h-auto w-full rounded-[20px]"
              />
            ))}
          </div>
        </div>
      </article>

      <section className="wrap pb-16 md:pb-30" aria-labelledby="next-heading">
        <h2 id="next-heading" className="type-section mb-6">
          下一個作品
        </h2>
        <div className="group relative">
          <WorkFrame slug={next.slug} className="h-[300px] md:h-[420px]" artClass="size-[192px] md:size-[269px]" />
          <WorkCaption work={next} heading="h3" />
        </div>
      </section>
    </>
  )
}
