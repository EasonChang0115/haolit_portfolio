'use client'

import { AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { Fragment, useState, type ReactNode } from 'react'

/**
 * 第一次載入時不播放進場動畫，站內換頁時才播放（與原本 Pages Router 的行為相同）。
 * App Router 換頁時舊頁面會立刻卸載，所以這裡只處理進場，不處理離場。
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [current, setCurrent] = useState({ pathname, navigated: false })

  if (current.pathname !== pathname) {
    setCurrent({ pathname, navigated: true })
  }

  return (
    <AnimatePresence key={pathname} initial={current.navigated}>
      <Fragment key="page">{children}</Fragment>
    </AnimatePresence>
  )
}
