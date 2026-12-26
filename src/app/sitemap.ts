import type { MetadataRoute } from 'next'
import { WORKS } from '@/data/works'
import { getArticles } from '@/lib/articles'
import { buildSitemap } from '@/lib/sitemap'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/archive', '/topics', '/projects', '/services', '/about', '/contact']
  return buildSitemap(getArticles(), [...pages, ...WORKS.map((work) => `/projects/${work.slug}`)])
}
