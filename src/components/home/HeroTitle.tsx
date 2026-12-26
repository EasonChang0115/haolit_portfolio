'use client'

import { type CSSProperties, useEffect } from 'react'

const LINES = ['放心交給我，', '我把它做出來。']

/**
 * 首頁標題：第一行維持細體，第二行逐字變粗。動畫是純 CSS，只播一次；
 * 螢幕閱讀器讀到的是 aria-label 上完整的一句話。
 */
export default function HeroTitle() {
  useEffect(() => {
    // 播完就記下來，之後換頁回首頁直接顯示完成的樣子。
    const timer = window.setTimeout(() => {
      document.documentElement.dataset.seen = '1'
      try {
        sessionStorage.setItem('hao-title', '1')
      } catch {
        // 無法儲存時下次重新整理會再播一次。
      }
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <h1 className="hero-title" aria-label={LINES.join('')}>
      {LINES.map((line, k) => {
        const chars = [...line]
        return (
          <span key={line} aria-hidden="true" className={k ? 'block pl-[0.7em]' : 'block'}>
            {chars.map((char, i) => (
              <span
                key={i}
                className="grow-weight"
                style={
                  {
                    '--w': k ? Math.round(100 + 800 * Math.min(1, i / (chars.length - 2))) : 100,
                    '--d': `${900 + i * 110}ms`,
                  } as CSSProperties
                }
              >
                {char}
              </span>
            ))}
          </span>
        )
      })}
    </h1>
  )
}
