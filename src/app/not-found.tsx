import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'
import PageTitle from '@/components/ui/PageTitle'

export const metadata: Metadata = {
  title: '找不到這個頁面 | HAO Lit',
}

export default function NotFound() {
  return (
    <div data-no-cta className="wrap pt-12 pb-32 md:pb-48">
      <p aria-hidden="true" className="text-soft text-[clamp(64px,10vw,128px)] leading-none font-black">
        404
      </p>
      <PageTitle thin="找不到" bold="這個頁面" className="mt-4" />
      <p className="type-body text-soft mt-6 max-w-[560px]">
        網址可能改了，或這篇文章已經移走。可以搜尋看看，或回到首頁。
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">回首頁</ButtonLink>
        <ButtonLink href="/search" variant="secondary">
          搜尋文章
        </ButtonLink>
      </div>
    </div>
  )
}
