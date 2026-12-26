import Link from 'next/link'
import { Suspense } from 'react'
import { pageMetadata } from '@/lib/site'
import SearchForm from './SearchForm'
import PageTitle from '@/components/ui/PageTitle'

export const metadata = pageMetadata({
  title: '搜尋',
  description: '用關鍵字搜尋 Eason 的技術文章。',
  path: '/search',
  noindex: true,
})

export default function SearchPage() {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <PageTitle thin="搜" bold="尋" />
      <noscript>
        <p className="type-body mt-6">
          搜尋需要 JavaScript。也可以直接看
          <Link href="/articles" className="text-accent underline">
            全部文章
          </Link>
          。
        </p>
      </noscript>
      <Suspense>
        <SearchForm />
      </Suspense>
    </div>
  )
}
