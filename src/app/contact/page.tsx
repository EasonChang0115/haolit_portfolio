import JsonLd from '@/components/seo/JsonLd'
import { buttonClass } from '@/components/ui/Button'
import { CONTACT_EMAIL, CONTACT_TOPICS, PROFILE_LINKS } from '@/data/profile'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '聊聊你的案子',
  description: '寫信給 Eason，說說你想做什麼。還沒想清楚也沒關係，可以一起整理。',
  path: '/contact',
})

export default function Contact() {
  return (
    <div data-no-cta data-has-profiles className="wrap pt-10 pb-18 md:pt-22 md:pb-40">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '聯絡', path: '/contact' },
        ])}
      />
      <h1 className="type-page">聊聊你的案子</h1>
      <p className="type-body text-soft mt-5 max-w-[600px] md:mt-7">
        寫信給我，說說你想做什麼。還沒想清楚也沒關係，我們可以一起整理。
      </p>
      <a href={`mailto:${CONTACT_EMAIL}`} className={buttonClass('primary', 'mt-5 md:mt-7')}>
        寫信給我
      </a>

      <h2 className="type-title mt-12 md:mt-19">信裡可以先寫</h2>
      <ul className="mt-4">
        {CONTACT_TOPICS.map((topic) => (
          <li key={topic} className="border-line type-body border-t py-[19px]">
            {topic}
          </li>
        ))}
      </ul>

      <h2 className="type-title mt-12 md:mt-19">其他找得到我的地方</h2>
      <ul className="mt-2 flex flex-wrap gap-x-6">
        {PROFILE_LINKS.map((profile) => (
          <li key={profile.href}>
            <a
              href={profile.href}
              target="_blank"
              rel="noreferrer"
              className="type-body text-accent inline-block rounded-sm py-2 underline underline-offset-4"
            >
              {profile.label}
              <span className="sr-only">（開新分頁）</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
