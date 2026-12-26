'use client'

import { useEffect, useRef, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'

const BEFORE = 8
/** 改善後只說「不到 1 秒」，所以計時到這裡就顯示 <1。 */
const AFTER_SHOWN = 0.8

/** 兩個計時器一起跑，讓人親自等滿 8 秒。 */
export default function RaceDemo() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const start = () => {
    const from = performance.now()
    setRunning(true)
    const tick = () => {
      const t = (performance.now() - from) / 1000
      setElapsed(Math.min(t, BEFORE))
      if (t < BEFORE) frame.current = requestAnimationFrame(tick)
      else setRunning(false)
    }
    tick()
  }

  const fast = elapsed >= AFTER_SHOWN
  const slow = elapsed >= BEFORE

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 tabular-nums">
        {[
          { label: '改善前（秒）', value: elapsed.toFixed(1), done: slow },
          { label: '改善後（秒）', value: fast ? '<1' : elapsed.toFixed(1), done: fast },
        ].map((timer) => (
          <p key={timer.label}>
            <span
              data-done={timer.done}
              className="data-[done=true]:text-work block text-[clamp(64px,9vw,128px)] leading-none font-thin tracking-[-0.06em] transition-[font-weight,color] duration-500 data-[done=true]:font-black"
            >
              {timer.value}
            </span>
            {timer.label}
          </p>
        ))}
      </div>
      <p className="sr-only" role="status">
        {slow ? '改善前等了 8 秒，改善後不到 1 秒。' : ''}
      </p>
      <button type="button" className={buttonClass('work', 'mt-6')} onClick={start} disabled={running}>
        {slow ? '再等一次' : '一起開啟，親自等等看'}
      </button>
      <div className="mt-3">
        <p className="text-soft text-[14px]">網站上的示範計時，不是原產品程式。</p>
      </div>
    </div>
  )
}
