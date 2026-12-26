import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 上層資料夾若有其他 lockfile，Next.js 會猜錯專案根目錄，所以明確指定。
  turbopack: { root: import.meta.dirname },
}

export default nextConfig
