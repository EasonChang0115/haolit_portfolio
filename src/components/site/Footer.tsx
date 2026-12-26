import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { PROFILE_LINKS } from '@/data/profile'
import { ALL_LINKS } from '@/lib/nav'

const link = 'type-ui hover:text-accent inline-block rounded-sm py-2.5'

/**
 * 邀請區塊加全站連結。聯絡、合作與找不到頁面用 `data-no-cta` 收起邀請區塊；
 * 內文已經列出個人頁面的頁面用 `data-has-profiles` 收起頁尾那一排。
 */
export default function Footer() {
  return (
    <footer data-site-footer className="bg-sheet">
      <div data-site-cta>
        <div className="wrap flex flex-col items-start gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-[72px]">
          <div>
            <h2 className="type-section">有案子想聊聊？</h2>
            <p className="type-body text-soft mt-2">說說你想做什麼，我來想怎麼做出來。</p>
          </div>
          <ButtonLink href="/contact" className="shrink-0">
            聊聊你的案子
          </ButtonLink>
        </div>
      </div>

      <div className="border-line border-t">
        <div className="wrap flex flex-col gap-2 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <nav aria-label="全站頁面">
            <ul className="flex flex-wrap gap-x-6">
              {ALL_LINKS.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className={link}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul
            data-footer-profiles
            aria-label="其他平台"
            className="text-soft flex flex-wrap gap-x-6"
          >
            {PROFILE_LINKS.map((profile) => (
              <li key={profile.href}>
                <a href={profile.href} target="_blank" rel="noreferrer" className={link}>
                  {profile.label}
                  <span className="sr-only">（開新分頁）</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
