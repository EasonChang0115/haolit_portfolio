'use client'

import { useEffect } from 'react'

/** 把目錄裡「讀到哪一段」的連結標成 aria-current。沒有 JavaScript 時目錄照常可用。 */
export default function TocSpy({ ids }: { ids: string[] }) {
  const key = ids.join('\n')

  useEffect(() => {
    const headings = key.split('\n').flatMap((id) => document.getElementById(id) ?? [])
    if (!headings.length) return

    let frame = 0
    const mark = () => {
      frame = 0
      // 最後一個已經捲過視窗上緣附近的標題；都還沒到就是第一個。
      const current = headings.findLast((h) => h.getBoundingClientRect().top <= 120) ?? headings[0]
      for (const link of document.querySelectorAll('[aria-labelledby="toc-title"] a')) {
        if (link.getAttribute('href') === `#${current.id}`)
          link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(mark)
    }
    mark()
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [key])

  return null
}
