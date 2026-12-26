import type { MetadataRoute } from 'next'
import { WORKS } from '@/data/works'
import { getArticles } from '@/lib/articles'
import { buildSitemap } from '@/lib/sitemap'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/about', '/projects', '/contact']
  return buildSitemap(getArticles(), [...pages, ...WORKS.map((work) => `/projects/${work.slug}`)])
}
