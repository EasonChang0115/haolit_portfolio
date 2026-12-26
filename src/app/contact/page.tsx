import JsonLd from '@/components/seo/JsonLd'
import { CONTACT_EMAIL, CONTACT_TOPICS, PROFILE_LINKS } from '@/data/profile'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'
import PageTitle from '@/components/ui/PageTitle'

export const metadata = pageMetadata({
  title: '聊聊你的案子',
  description: '寫信給 Eason，說說你想做什麼。還沒想清楚也沒關係，可以一起整理。',
  path: '/contact',
})

export default function Contact() {
  return (
    <div data-no-cta data-has-profiles className="wrap pt-10 pb-24 md:pt-20 md:pb-36">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '聯絡', path: '/contact' },
        ])}
      />
      <PageTitle thin="聊聊" bold="你的案子" />
      <p className="mt-8 max-w-[24em] text-[21px]">
        寫信給我，說說你想做什麼。還沒想清楚也沒關係，我們可以一起整理。
      </p>
      <p className="mt-14 md:mt-24 md:text-right">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="text-accent inline-block text-[clamp(40px,5vw,68px)] leading-tight font-black underline decoration-2 underline-offset-[0.12em]"
        >
          寫信給我
        </a>
      </p>

      <div className="mt-20 grid gap-14 md:mt-32 md:grid-cols-[7fr_4fr] md:gap-20">
        <section>
          <h2 className="type-title">信裡可以先寫</h2>
          <ul className="mt-4 text-[21px] leading-[2]">
            {CONTACT_TOPICS.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="type-title">其他找得到我的地方</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {PROFILE_LINKS.map((profile) => (
              <li key={profile.href}>
                <a
                  href={profile.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {profile.label}
                  <span className="sr-only">（開新分頁）</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
