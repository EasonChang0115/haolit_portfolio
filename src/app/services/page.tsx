import SectionLabel from '@/components/layout/SectionLabel'
import ServicesPanel from '@/components/layout/ServicesPanel'
import JsonLd from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { CONTACT_TOPICS } from '@/data/profile'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'
import PageTitle from '@/components/ui/PageTitle'

export const metadata = pageMetadata({
  title: '合作',
  description:
    '想找 Eason 做案子：網站、手機與桌面 App、直播與即時訊息的前端開發，附做過的相關作品和聯絡方式。',
  path: '/services',
})

export default function ServicesPage() {
  return (
    <div data-no-cta className="wrap pt-10 pb-24 md:pt-20 md:pb-36">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '合作', path: '/services' },
        ])}
      />
      <PageTitle thin="找我" bold="合作" />
      <p className="mt-8 max-w-[22em] text-[21px]">
        有想做的產品，可以找我。下面是我能幫忙的事，和做過的相關作品。
      </p>

      <section aria-labelledby="services-heading" className="mt-20 md:mt-28">
        <SectionLabel id="services-heading" className="mb-16">
          可以幫忙做什麼
        </SectionLabel>
        <ServicesPanel />
      </section>

      <section aria-labelledby="start-heading" className="mt-28 md:mt-40">
        <SectionLabel id="start-heading">怎麼開始</SectionLabel>
        <p className="mt-6 max-w-[30em]">
          寫信給我，說說你想做什麼。還沒想清楚也沒關係，我們可以一起整理。
        </p>
        <h3 className="type-title mt-10">信裡可以先寫</h3>
        <ul className="mt-3 text-[21px] leading-[2]">
          {CONTACT_TOPICS.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
        <ButtonLink href="/contact" className="mt-8">
          聊聊你的案子
        </ButtonLink>
      </section>
    </div>
  )
}
