import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import PageTransition from '@/components/PageTransition'
import '@/styles/globals.css'
import type { Metadata } from 'next'
import { Montserrat } from 'next/font/google'
import type { ReactNode } from 'react'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-mont' })

export const metadata: Metadata = {
  icons: { icon: '/favicon.ico' },
}

// 在第一次繪製前套用深淺色主題，避免畫面閃爍。
const themeScript = `
if (
  localStorage.getItem('theme') === 'dark' ||
  (!('theme' in localStorage) &&
    window.matchMedia('(prefers-color-scheme: dark)').matches)
) {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}
`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <main
          className={`${montserrat.variable} font-mont bg-light dark:bg-dark h-full min-h-screen w-full`}
        >
          <Navbar />
          <PageTransition>{children}</PageTransition>
          <Footer />
        </main>
      </body>
    </html>
  )
}
