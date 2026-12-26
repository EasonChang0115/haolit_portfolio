import Image from 'next/image'
import Link from 'next/link'
import SectionLabel from '@/components/layout/SectionLabel'
import JsonLd from '@/components/seo/JsonLd'
import { CARE_ABOUT, EDUCATION, EXPERIENCE, INTRO, PHOTO, SKILLS } from '@/data/profile'
import { getWork } from '@/data/works'
import { breadcrumbJsonLd, personJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '關於我',
  description:
    '我是 Eason，2017 年開始做網站，從前端一路做到全端。設計過整個系統的架構、帶過前端團隊，現在在台達電子開發企業知識平台。',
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

      <div className="wrap pt-10 md:pt-20">
        <h1 className="type-page">
          <span className="inline-block">我是 Eason，</span>
          <span className="inline-block">把想法做成產品的人。</span>
        </h1>
        <div className="mt-10 grid gap-12 md:mt-16 md:grid-cols-[5fr_6fr] md:items-end md:gap-20">
          <Image
            {...PHOTO}
            alt={PHOTO.alt}
            preload
            sizes="(min-width: 768px) 45vw, 100vw"
            className="aspect-[4/5] w-full rounded-lg object-cover"
          />
          <div className="max-w-[30em] space-y-6">
            <p className="text-[clamp(19px,1.8vw,23px)] leading-[1.8]">{INTRO}</p>
            <p>{CARE_ABOUT}</p>
            <p>HAO 是我名字的最後一個字，Lit 是「很厲害」的意思。</p>
            <p>不寫程式的時候，我聽音樂、玩 LOL，也喜歡旅行，看古蹟和風景。</p>
          </div>
        </div>
      </div>

      <section id="experience" className="wrap pt-28 md:pt-44" aria-labelledby="experience-heading">
        <SectionLabel id="experience-heading">經歷</SectionLabel>
        <ul className="mt-12 md:mt-20">
          {EXPERIENCE.map((job) => {
            const main = Boolean(job.highlights)
            return (
              <li
                key={job.company}
                className={`grid gap-3 md:grid-cols-[5fr_7fr] md:gap-10 ${main ? 'pb-20 md:pb-28' : 'pb-10 md:ml-[20%]'}`}
              >
                <div>
                  {/* 大年份是裝飾，完整期間在公司名稱下面。 */}
                  {main ? (
                    <p
                      aria-hidden="true"
                      className="text-soft text-[clamp(40px,5vw,68px)] leading-none font-black"
                    >
                      {job.period.slice(0, 4)}
                    </p>
                  ) : null}
                  <h3 className={main ? 'mt-3 text-[30px] font-black' : 'type-title'}>
                    {job.company}
                  </h3>
                  <p className="type-meta text-soft">{job.period}</p>
                </div>
                <div className={main ? 'md:pt-4' : ''}>
                  <p className="font-bold">{job.role}</p>
                  <p className="mt-2 max-w-[34em]">{job.summary}</p>
                  {job.highlights ? (
                    <ul className="mt-5 max-w-[34em] space-y-3">
                      {job.highlights.map((highlight) => (
                        <li key={highlight} className="border-line border-l-2 pl-4">
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {job.work ? (
                    <p className="mt-3" data-work={job.work}>
                      <Link
                        href={`/projects/${job.work}`}
                        className="text-work inline-flex min-h-11 items-center font-bold underline underline-offset-4"
                      >
                        {getWork(job.work)!.name}
                      </Link>
                    </p>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="wrap pt-12 md:pt-20" aria-labelledby="skills-heading">
        <SectionLabel id="skills-heading">技術</SectionLabel>
        <dl className="mt-12 space-y-8 md:mt-16">
          {SKILLS.map((skill, i) => (
            <div key={skill.group} className={i % 2 ? 'md:ml-[22%]' : ''}>
              <dt className="font-black">{skill.group}</dt>
              <dd className="max-w-[24em] text-[21px] leading-[1.8]">
                {skill.items.join('、')}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pt-24 pb-24 md:pt-36 md:pb-36" aria-labelledby="education-heading">
        <SectionLabel id="education-heading">學歷</SectionLabel>
        <p className="mt-2 text-[21px]">{EDUCATION}</p>
      </section>
    </>
  )
}
