import { TagLink } from '@/components/ui/Tag'
import { getTags } from '@/lib/articles'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: '標籤',
  description: '依標籤瀏覽 Eason 的所有技術文章。',
  path: '/tags',
})

export default function TagsPage() {
  return (
    <div className="wrap pt-8 pb-16 md:pt-16 md:pb-30">
      <h1 className="type-page">標籤</h1>
      <ul className="mt-7 flex flex-wrap gap-2 md:mt-10">
        {getTags().map((tag) => (
          <li key={tag.slug}>
            <TagLink href={`/tags/${tag.slug}`}>
              {tag.name}（{tag.articles.length}）
            </TagLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
