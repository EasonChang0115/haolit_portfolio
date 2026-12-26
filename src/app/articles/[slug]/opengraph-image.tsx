import { ImageResponse } from 'next/og'
import { getArticle, getArticles } from '@/lib/articles'
import { site } from '@/lib/site'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = '文章分享圖'
export const dynamicParams = false

export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }))

/** 建置時產生；中文字型由 next/og 依標題用字下載。 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = getArticle((await params).slug)!
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 96,
        background: '#F4F5F7',
        color: '#0D1117',
      }}
    >
      <div style={{ display: 'flex', fontSize: 36 }}>{site.name}</div>
      <div style={{ display: 'flex', fontSize: 68, lineHeight: 1.3 }}>{article.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 28, color: '#535D68' }}>
          {`${article.topic}・${article.date}`}
        </div>
        <div
          style={{
            display: 'flex',
            height: 12,
            marginTop: 32,
            borderRadius: 6,
            background: 'linear-gradient(90deg, #3355FF, #8A5CFF, #12B5E5)',
          }}
        />
      </div>
    </div>,
    size,
  )
}
