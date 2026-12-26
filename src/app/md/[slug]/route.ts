import { getArticle, getArticles } from '@/lib/articles'
import { articleMarkdown } from '@/lib/feeds'
import { absoluteUrl } from '@/lib/site'

export const dynamic = 'force-static'
export const dynamicParams = false

export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }))

/** 對外網址是 /articles/<slug>.md（next.config 的 rewrite）。 */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const article = getArticle((await params).slug)!
  return new Response(articleMarkdown(article), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${absoluteUrl(`/articles/${article.slug}`)}>; rel="canonical"`,
    },
  })
}
