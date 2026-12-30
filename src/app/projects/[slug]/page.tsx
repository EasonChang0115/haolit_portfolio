import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/seo/JsonLd'
import { WORK_PAGES } from '@/components/works/pages'
import { NextWork } from '@/components/works/parts'
import { getWork, WORKS } from '@/data/works'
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
  const path = `/projects/${work.slug}`
  const Page = WORK_PAGES[work.slug]

  return (
    <>
      <JsonLd
        data={creativeWorkJsonLd({
          name: work.name,
          description: work.intro,
          path,
          url: work.website ?? work.link?.href,
          image: work.cover.src,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '作品', path: '/projects' },
          { name: work.name, path },
        ])}
      />
      <article data-work={work.slug}>
        <Page work={work} />
      </article>
      <NextWork work={work} />
    </>
  )
}
