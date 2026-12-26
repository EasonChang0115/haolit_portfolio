'use client'

import { useState, type ReactNode } from 'react'
import { ArticleList } from '@/components/ui/ArticleRow'
import { buttonClass } from '@/components/ui/Button'
import styles from './MoreList.module.css'

/** 全部文章都在伺服器輸出的 HTML 裡，這裡只負責先收合第 9 篇以後。 */
export default function MoreList({ count, children }: { count: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className={expanded ? undefined : styles.collapsed}>
      <ArticleList>{children}</ArticleList>
      {!expanded && count > 8 ? (
        <button
          type="button"
          className={buttonClass('secondary', `mt-7 min-h-[52px] md:mt-10 ${styles.more}`)}
          onClick={() => setExpanded(true)}
        >
          載入更多
        </button>
      ) : null}
    </div>
  )
}
