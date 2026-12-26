import Image from 'next/image'
import JsonLd from '@/components/seo/JsonLd'
import { EDUCATION, EXPERIENCE, PHOTO } from '@/data/profile'
import { breadcrumbJsonLd, personJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '關於我',
  description:
    '我是 Eason，資深軟體工程師，做前端開發，也帶過團隊、設計過整個系統的架構，現在一直在研究怎麼把 AI 用進真正的產品。',
  path: '/about',
})

export default function About() {
  return (
    <>
      <JsonLd data={personJsonLd()} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '關於我', path: '/about' },
        ])}
      />

      <div className="wrap flex flex-col gap-16 pt-8 pb-14 md:flex-row md:items-start md:justify-between md:gap-16 md:pt-16 md:pb-26">
        <div className="max-w-[712px]">
          <h1 className="type-page">
            我是 Eason，
            <br />
            把想法做成產品的人。
          </h1>
          <div className="type-body mt-4.5 space-y-4.5 md:mt-6 md:space-y-6">
            <p>
              我是資深軟體工程師，做前端開發，也帶過團隊、設計過整個系統的架構。現在一直在研究怎麼把
              AI 用進真正的產品。
            </p>
            <p>HAO 是我名字的最後一個字，Lit 是「很厲害」的意思。</p>
            <p>不寫程式的時候，我聽音樂、玩 LOL，也喜歡旅行，看古蹟和風景。</p>
          </div>
        </div>
        {PHOTO ? (
          <Image
            {...PHOTO}
            alt={PHOTO.alt}
            priority
            sizes="(min-width: 768px) 440px, 100vw"
            className="aspect-[342/380] md:aspect-[440/540] w-full rounded-[20px] object-cover md:w-[min(440px,35vw)]"
          />
        ) : null}
      </div>

      <section className="wrap pb-14 md:pb-26" aria-labelledby="experience-heading">
        <h2 id="experience-heading" className="type-section mb-6 md:mb-8">
          經歷
        </h2>
        <ul>
          {EXPERIENCE.map((job) => (
            <li
              key={job.company}
              className="border-line grid gap-2 border-t py-5 md:grid-cols-[300px_1fr_auto] md:items-baseline md:gap-8 md:py-[23px]"
            >
              <h3 className="type-title">{job.company}</h3>
              <p className="type-body">{job.role}</p>
              <p className="type-meta text-soft md:type-ui md:text-right">{job.period}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-16 md:pb-30" aria-labelledby="education-heading">
        <h2 id="education-heading" className="type-section mb-3">
          學歷
        </h2>
        <p className="type-body">{EDUCATION}</p>
      </section>
    </>
  )
}
