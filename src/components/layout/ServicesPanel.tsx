import Link from 'next/link'
import { SERVICES } from '@/data/services'
import { getWork, shortName } from '@/data/works'

const link = 'inline-flex min-h-11 items-center font-bold underline underline-offset-4'

/** 疊在底色上的大面板，分欄列出能幫忙的事；AI 那一欄往上凸出。 */
export default function ServicesPanel() {
  return (
    <ul className="services-panel">
      {SERVICES.map((service) => (
        <li key={service.title} data-raised={service.works.includes('jundoupai')}>
          <h3 className="text-[21px] leading-snug font-bold">{service.title}</h3>
          <p className="mt-4 text-[16px]">{service.description}</p>
          <ul aria-label={`${service.title}的相關作品`} className="mt-3 flex flex-wrap gap-x-4">
            {service.works.map((slug) => (
              <li key={slug} data-work={slug}>
                <Link href={`/projects/${slug}`} className={`text-work ${link}`}>
                  {shortName(getWork(slug)!)}
                </Link>
              </li>
            ))}
            {service.more ? (
              <li>
                <Link href={service.more.href} className={`text-accent ${link}`}>
                  {service.more.label}
                </Link>
              </li>
            ) : null}
          </ul>
        </li>
      ))}
    </ul>
  )
}
