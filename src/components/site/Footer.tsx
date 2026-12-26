import { ButtonLink } from '@/components/ui/Button'

/** 每頁底部的邀請區塊。聯絡頁與找不到頁面用 `data-no-cta` 收起來。 */
export default function Footer() {
  return (
    <footer data-site-cta className="bg-sheet">
      <div className="wrap flex flex-col items-start gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-[72px]">
        <div>
          <h2 className="type-section">有案子想聊聊？</h2>
          <p className="type-body text-soft mt-2">說說你想做什麼，我來想怎麼做出來。</p>
        </div>
        <ButtonLink href="/contact" className="shrink-0">
          聊聊你的案子
        </ButtonLink>
      </div>
    </footer>
  )
}
