import Image from 'next/image'
import Link from 'next/link'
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

      <div className="wrap flex flex-col gap-16 pt-8 pb-14 md:flex-row md:items-start md:justify-between md:gap-16 md:pt-16 md:pb-26">
        <div className="max-w-[712px]">
          <h1 className="type-page">
            我是 Eason，
            <br />
            把想法做成產品的人。
          </h1>
          <div className="type-body mt-4.5 space-y-4.5 md:mt-6 md:space-y-6">
            <p>{INTRO}</p>
            <p>{CARE_ABOUT}</p>
            <p>HAO 是我名字的最後一個字，Lit 是「很厲害」的意思。</p>
            <p>不寫程式的時候，我聽音樂、玩 LOL，也喜歡旅行，看古蹟和風景。</p>
          </div>
        </div>
        <Image
          {...PHOTO}
          alt={PHOTO.alt}
          preload
          sizes="(min-width: 768px) 540px, 100vw"
          className="aspect-[342/380] w-full rounded-[20px] object-cover md:aspect-[440/540] md:w-[min(440px,35vw)]"
        />
      </div>

      <section id="experience" className="wrap pb-14 md:pb-26" aria-labelledby="experience-heading">
        <h2 id="experience-heading" className="type-section mb-6 md:mb-8">
          經歷
        </h2>
        <ul>
          {EXPERIENCE.map((job) => {
            const main = Boolean(job.highlights)
            return (
              <li
                key={job.company}
                className={`border-line grid gap-2 border-t md:grid-cols-[300px_minmax(0,1fr)] md:gap-x-8 ${main ? 'py-6 md:py-8' : 'py-4 md:py-5'}`}
              >
                <div>
                  <h3 className={main ? 'type-title' : 'type-body font-bold'}>{job.company}</h3>
                  <p className={`type-meta text-soft ${main ? 'mt-1' : ''}`}>{job.period}</p>
                </div>
                <div className={main ? '' : 'text-soft'}>
                  <p className={main ? 'type-body font-medium' : 'type-ui font-medium'}>
                    {job.role}
                  </p>
                  <p className={main ? 'type-body mt-2' : 'type-ui mt-1'}>{job.summary}</p>
                  {job.highlights ? (
                    <ul className="type-body marker:text-soft mt-3 list-disc space-y-1.5 pl-5">
                      {job.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  ) : null}
                  {job.work ? (
                    <p className="mt-2">
                      <Link
                        href={`/projects/${job.work}`}
                        className="type-ui text-accent inline-block rounded-sm py-2 underline underline-offset-4"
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

      <section className="wrap pb-14 md:pb-26" aria-labelledby="skills-heading">
        <h2 id="skills-heading" className="type-section mb-6 md:mb-8">
          技術
        </h2>
        <dl>
          {SKILLS.map((skill) => (
            <div
              key={skill.group}
              className="border-line grid gap-1 border-t py-4 md:grid-cols-[300px_minmax(0,1fr)] md:gap-x-8 md:py-5"
            >
              <dt className="type-body font-bold">{skill.group}</dt>
              <dd className="type-body">{skill.items.join('、')}</dd>
            </div>
          ))}
        </dl>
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
