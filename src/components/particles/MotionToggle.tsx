'use client'

import { useSyncExternalStore } from 'react'

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributeFilter: ['data-motion'] })
  return () => observer.disconnect()
}
const isPaused = () => document.documentElement.dataset.motion === 'paused'

/** 暫停或繼續全站的粒子動畫；偏好在這次造訪內保留（見 src/lib/theme.ts）。 */
export default function MotionToggle() {
  const paused = useSyncExternalStore(subscribe, isPaused, () => false)
  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={paused}
      onClick={() => {
        const next = paused ? 'on' : 'paused'
        document.documentElement.dataset.motion = next
        try {
          sessionStorage.setItem('motion', next)
        } catch {
          // 無法儲存時只影響目前頁面。
        }
      }}
    >
      {paused ? '播放動畫' : '暫停動畫'}
    </button>
  )
}
