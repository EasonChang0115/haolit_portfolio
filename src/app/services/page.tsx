import Link from 'next/link'
import JsonLd from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { CONTACT_TOPICS } from '@/data/profile'
import { getWork } from '@/data/works'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '合作',
  description:
    '想找 Eason 做案子：網站、手機與桌面 App、直播與即時訊息的前端開發，附做過的相關作品和聯絡方式。',
  path: '/services',
})

/** 只寫作品和經歷查得到的事。 */
const SERVICES: {
  title: string
  description: string
  works: string[]
  more?: { href: string; label: string }
}[] = [
  {
    title: '網站與網頁系統',
    description: '用 React、Vue 做前端，例如線上測驗系統、在瀏覽器裡畫圖的打版工具。',
    works: ['liangshishu', 'pattern-go'],
  },
  {
    title: '手機與桌面 App',
    description: '用 React Native 做手機 App，或用 Electron 把網頁做成桌面版。',
    works: ['homary', 'swise'],
  },
  {
    title: '直播、視訊與即時訊息',
    description: '視訊會議、直播和聊天室的前端；做過的產品用到 WebRTC、WebSocket 和 AWS IVS。',
    works: ['swise', 'kaumaru'],
  },
  {
    title: '有 AI 功能的產品',
    description:
      '軍鬥牌的對戰 AI，我負責把對戰策略實作成程式；現在在企業知識平台用 LLM 做智慧搜尋和知識問答。AI 食譜 App homary 則是我做前端開發，也負責和業者溝通。',
    works: ['jundoupai', 'homary'],
    more: { href: '/about#experience', label: 'LLM 搜尋的經歷' },
  },
  {
    title: '架構設計',
    description: '在版騰信息科技擔任前端主管時，從零設計服裝打版系統的整體架構。',
    works: ['pattern-go'],
  },
]

export default function ServicesPage() {
  return (
    <div data-no-cta className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '合作', path: '/services' },
        ])}
      />
      <h1 className="type-page">合作</h1>
      <p className="type-body text-soft mt-5 max-w-[640px] md:mt-7">
        有想做的產品，可以找我。下面是我能幫忙的事，和做過的相關作品。
      </p>

      <section aria-labelledby="services-heading" className="mt-12 md:mt-19">
        <h2 id="services-heading" className="type-section mb-6 md:mb-8">
          可以幫忙做什麼
        </h2>
        <ul>
          {SERVICES.map((service) => (
            <li
              key={service.title}
              className="border-line grid gap-2 border-t py-6 md:grid-cols-[300px_minmax(0,1fr)] md:gap-8"
            >
              <h3 className="type-title">{service.title}</h3>
              <div>
                <p className="type-body">{service.description}</p>
                {service.works.length ? (
                  <ul
                    aria-label={`${service.title}的相關作品`}
                    className="mt-2 flex flex-wrap gap-x-5"
                  >
                    {service.works.map((slug) => (
                      <li key={slug}>
                        <Link
                          href={`/projects/${slug}`}
                          className="type-ui text-accent inline-block rounded-sm py-2 underline underline-offset-4"
                        >
                          {getWork(slug)!.name}
                        </Link>
                      </li>
                    ))}
                    {service.more ? (
                      <li>
                        <Link
                          href={service.more.href}
                          className="type-ui text-accent inline-block rounded-sm py-2 underline underline-offset-4"
                        >
                          {service.more.label}
                        </Link>
                      </li>
                    ) : null}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="start-heading" className="mt-12 md:mt-19">
        <h2 id="start-heading" className="type-section">
          怎麼開始
        </h2>
        <p className="type-body mt-5 max-w-[640px]">
          寫信給我，說說你想做什麼。還沒想清楚也沒關係，我們可以一起整理。
        </p>
        <h3 className="type-title mt-8">信裡可以先寫</h3>
        <ul className="mt-4">
          {CONTACT_TOPICS.map((topic) => (
            <li key={topic} className="border-line type-body border-t py-[19px]">
              {topic}
            </li>
          ))}
        </ul>
        <ButtonLink href="/contact" className="mt-5 md:mt-7">
          聊聊你的案子
        </ButtonLink>
      </section>
    </div>
  )
}
