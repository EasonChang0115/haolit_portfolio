import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import Footer from '@/components/site/Footer'
import Header from '@/components/site/Header'
import { site } from '@/lib/site'
import { themeScript } from '@/lib/theme'
import '@/styles/globals.css'

// 字型由 scripts/subset-fonts.mjs 產生，dev 與 build 前會自動執行。
const noto = localFont({
  src: [
    { path: '../fonts/generated/noto-core-400.woff2', weight: '400' },
    { path: '../fonts/generated/noto-core-500.woff2', weight: '500' },
    { path: '../fonts/generated/noto-core-700.woff2', weight: '700' },
  ],
  variable: '--font-noto',
  display: 'swap',
})

const notoMore = localFont({
  src: [
    { path: '../fonts/generated/noto-more-400.woff2', weight: '400' },
    { path: '../fonts/generated/noto-more-500.woff2', weight: '500' },
    { path: '../fonts/generated/noto-more-700.woff2', weight: '700' },
  ],
  variable: '--font-noto-more',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

const plex = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-plex',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  // Google Search Console 驗證碼：第一組來自舊站，第二組是目前使用的帳號。
  verification: {
    google: [
      'LRcITAcDzreJqGsLpnduN7qLfxWmuoyeMdAJ7UWfzJg',
      'KgZxI99u08jfJs1SnLdDa6BR_E6EsnFaUKSIUZ2RJcY',
    ],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f5f7' },
    { media: '(prefers-color-scheme: dark)', color: '#090b10' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={site.lang}
      className={`${noto.variable} ${notoMore.variable} ${plex.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="bg-ink text-paper type-ui fixed top-2 left-2 z-[60] -translate-y-20 rounded-full px-5 py-2 focus-visible:translate-y-0"
        >
          跳到主要內容
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
