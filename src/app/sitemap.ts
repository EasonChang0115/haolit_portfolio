import type { MetadataRoute } from 'next'
import { getArticles } from '@/lib/articles'
import { buildSitemap } from '@/lib/sitemap'

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(getArticles(), ['/', '/about', '/projects'])
}
