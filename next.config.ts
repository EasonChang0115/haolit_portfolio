import type { NextConfig } from 'next'
import { getArticles } from './src/lib/articles'
import { buildRedirects } from './src/lib/redirects'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 上層資料夾若有其他 lockfile，Next.js 會猜錯專案根目錄，所以明確指定。
  turbopack: { root: import.meta.dirname },
  redirects: async () => buildRedirects(getArticles()),
  rewrites: async () => [{ source: '/articles/:slug([\\w-]+).md', destination: '/md/:slug' }],
}

export default nextConfig
