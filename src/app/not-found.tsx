import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: '找不到這個頁面 | HAO Lit',
}

export default function NotFound() {
  return (
    <div data-no-cta className="wrap pt-30 pb-40 md:pt-50 md:pb-60">
      <h1 className="type-page">找不到這個頁面</h1>
      <p className="type-body text-soft mt-4.5 max-w-[560px] md:mt-6">
        網址可能改了，或這篇文章已經移走。可以搜尋看看，或回到首頁。
      </p>
      <div className="mt-4.5 flex flex-wrap gap-3 md:mt-6">
        <ButtonLink href="/">回首頁</ButtonLink>
        <ButtonLink href="/search" variant="secondary">
          搜尋文章
        </ButtonLink>
      </div>
    </div>
  )
}
