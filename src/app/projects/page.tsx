import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/seo/JsonLd'
import PageTitle from '@/components/ui/PageTitle'
import ParticleArt from '@/components/ui/ParticleArt'
import AppCover from '@/components/works/AppCover'
import { MIN_COVER_WIDTH, shortName, WORKS } from '@/data/works'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '作品',
  description:
    'Eason 做過的作品：糰糰整理 Tidy Hamster、Pattern Go 打版系統、SWise 虛擬辦公室、軍鬥牌、homary AI 食譜 App、Kaumaru 直播募資、良師塾線上教室。',
  path: '/projects',
})

export default function Projects() {
  return (
    <div className="pt-10 pb-20 md:pt-20 md:pb-36">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '作品', path: '/projects' },
        ])}
      />
      <div className="wrap">
        <PageTitle thin="做過的" bold="作品" />
      </div>

      {/* 圖片輪流貼左邊和右邊，說明面板疊上圖的一角。 */}
      <ul className="mt-12 space-y-20 md:mt-20 md:space-y-32">
        {WORKS.map((work, i) => (
          <li
            key={work.slug}
            data-work={work.slug}
            className="project-row group"
            data-side={i % 2 ? 'right' : 'left'}
          >
            <div className="project-shot">
              {work.cover.app ? (
                <AppCover images={work.cover.app} preload={i === 0} />
              ) : work.cover.width >= MIN_COVER_WIDTH ? (
                <Image
                  src={work.cover.src}
                  width={work.cover.width}
                  height={work.cover.height}
                  alt={work.cover.alt}
                  preload={i === 0}
                  sizes="(min-width: 768px) 68vw, 100vw"
                  className="h-auto w-full"
                  style={{ maxWidth: work.cover.width }}
                />
              ) : (
                <ParticleArt name={work.slug} className="my-10 aspect-[16/9] w-full" />
              )}
            </div>
            <div className="project-panel">
              <h2 className="type-section">
                <Link
                  href={`/projects/${work.slug}`}
                  className="group-hover:text-work after:absolute after:inset-0"
                >
                  {shortName(work)}
                </Link>
              </h2>
              <p className="mt-2">{work.summary}</p>
              <p className="text-soft mt-2 text-[14px]">
                {work.stack}
                {work.ended ? `，${work.ended}` : ''}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
