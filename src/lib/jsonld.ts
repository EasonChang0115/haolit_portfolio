import { PROFILE_LINKS, SKILLS } from '@/data/profile'
import { absoluteUrl, site } from './site'

const person = {
  '@type': 'Person',
  '@id': absoluteUrl('/#person'),
  name: site.author.name,
  url: absoluteUrl('/about'),
}

export const websiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': absoluteUrl('/#website'),
  url: absoluteUrl('/'),
  name: site.name,
  description: site.description,
  inLanguage: site.lang,
  author: { '@id': person['@id'] },
})

/** 只放公開資料。畫面上要看得到姓名與職稱才能使用。 */
export const personJsonLd = () => ({
  '@context': 'https://schema.org',
  ...person,
  alternateName: site.author.fullName,
  jobTitle: site.author.jobTitle,
  worksFor: { '@type': 'Organization', name: '台達電子' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: '清華大學南大校區' },
  knowsAbout: SKILLS.flatMap((skill) => skill.items),
  sameAs: PROFILE_LINKS.map((link) => link.href),
})

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
})

export const blogPostingJsonLd = (article: {
  slug: string
  title: string
  summary: string
  date: string
  updated?: string
  tags: string[]
}) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: article.title,
  description: article.summary,
  datePublished: article.date,
  dateModified: article.updated ?? article.date,
  author: person,
  keywords: article.tags.join(', '),
  inLanguage: site.lang,
  url: absoluteUrl(`/articles/${article.slug}`),
  mainEntityOfPage: absoluteUrl(`/articles/${article.slug}`),
  image: absoluteUrl(`/articles/${article.slug}/opengraph-image`),
})

export const creativeWorkJsonLd = (work: {
  name: string
  description: string
  path: string
  url?: string
  image?: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: work.name,
  description: work.description,
  url: absoluteUrl(work.path),
  ...(work.url ? { sameAs: [work.url] } : {}),
  ...(work.image ? { image: absoluteUrl(work.image) } : {}),
  author: person,
})
