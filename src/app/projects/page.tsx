import JsonLd from '@/components/seo/JsonLd'
import WorkList from '@/components/works/WorkList'
import { WORKS } from '@/data/works'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '作品',
  description:
    'Eason 做過的作品：Pattern Go 打版系統、SWise 虛擬辦公室、軍鬥牌、homary AI 食譜 App、Kaumaru 直播募資、良師塾線上教室。',
  path: '/projects',
})

export default function Projects() {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首頁', path: '/' },
          { name: '作品', path: '/projects' },
        ])}
      />
      <h1 className="type-page mb-8 md:mb-14">作品</h1>
      <WorkList works={WORKS} />
    </div>
  )
}
