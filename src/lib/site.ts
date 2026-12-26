import type { Metadata } from 'next'

/** 正式網址與站台資訊只在這裡設定。 */
export const site = {
  url: 'https://haolit.net',
  name: 'HAO Lit',
  description: 'Eason 的個人網站：前端、後端、演算法的技術文章與作品。',
  lang: 'zh-Hant-TW',
  locale: 'zh_TW',
  author: {
    name: 'Eason',
    fullName: 'Eason Chang',
    jobTitle: '全端資深軟體開發工程師',
    bio: '資深軟體工程師，一直在研究怎麼把 AI 用進真正的產品。',
    github: 'https://github.com/EasonChang0115',
  },
  /** 預設分享圖（1200x630），放在 public/。 */
  ogImage: '/og-default.png',
} as const

export const absoluteUrl = (path: string) => new URL(path, site.url).href

interface PageMetadataInput {
  title: string
  description: string
  path: string
  noindex?: boolean
  /** 文章頁有自己的 opengraph-image，不要指定預設圖。 */
  article?: { published: string; modified: string; tags: string[] }
}

/** 每一頁都用這個產生 title、description、canonical 與 Open Graph。 */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path, noindex, article } = input
  const shared = { title, description, url: path, siteName: site.name, locale: site.locale }
  return {
    metadataBase: new URL(site.url),
    title: { absolute: path === '/' ? title : `${title} | ${site.name}` },
    description,
    alternates: { canonical: path, types: { 'application/rss+xml': '/rss.xml' } },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: article
      ? {
          ...shared,
          type: 'article',
          publishedTime: article.published,
          modifiedTime: article.modified,
          authors: [site.author.name],
          tags: article.tags,
        }
      : { ...shared, type: 'website', images: [site.ogImage] },
    twitter: { card: 'summary_large_image' },
  }
}
