'use client'

import { useEffect, useRef, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import DemoNote from './DemoNote'

const CHAT = [
  ['小魚', '晚安，剛下班就來了'],
  ['阿哲', '那個帆布袋裝得下筆電嗎？'],
  ['主播', '裝得下，我拿給大家看'],
  ['Mina', '杯子顏色好好看'],
  ['阿哲', '好，那我考慮一下'],
  ['小魚', '可以再看一次蠟燭嗎？'],
  ['主播', '沒問題，下一個就介紹'],
  ['Kai', '第一次來，先按個愛心'],
]
const PRODUCTS = ['手作陶杯', '帆布托特包', '香氛蠟燭']
const VISIBLE = 6

/** 虛構的直播間：聊天和愛心陸續進來，可以暫停。 */
export default function LiveDemo() {
  const [count, setCount] = useState(VISIBLE - 2)
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([])
  const [likes, setLikes] = useState(0)
  const [product, setProduct] = useState<string>()
  // undefined 表示還沒按過：照系統的減少動態設定。
  const [choice, setChoice] = useState<boolean>()
  const [reduced, setReduced] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const id = useRef(0)
  const paused = choice ?? reduced

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    const update = () => {
      setReduced(query.matches)
      setVisible(inView && !document.hidden)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    if (root.current) observer.observe(root.current)
    query.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      query.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const heart = () => setHearts((all) => [...all.slice(-12), { id: ++id.current, x: (id.current * 37) % 70 }])

  useEffect(() => {
    if (paused || !visible) return
    const chat = window.setInterval(() => setCount((n) => n + 1), 1800)
    const love = window.setInterval(heart, 1100)
    return () => {
      window.clearInterval(chat)
      window.clearInterval(love)
    }
  }, [paused, visible])

  const messages = Array.from({ length: Math.min(count, VISIBLE) }, (_, i) => {
    const n = count - Math.min(count, VISIBLE) + i
    return { n, who: CHAT[n % CHAT.length][0], text: CHAT[n % CHAT.length][1] }
  })

  return (
    <div ref={root} data-paused={paused} className="live-room">
      <div className="live-screen">
        <p className="text-[14px] font-bold">
          <span className="bg-work text-on mr-2 rounded px-2 py-0.5">直播中</span>
          虛構的示範直播間
        </p>
        <ul className="mt-auto space-y-1.5 text-[15px]">
          {messages.map((m) => (
            <li key={m.n}>
              <b className="text-work mr-2">{m.who}</b>
              {m.text}
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="pointer-events-none absolute right-3 bottom-4 h-[70%] w-24">
          {hearts.map((h) => (
            <span
              key={h.id}
              className="live-heart"
              style={{ left: `${h.x}%` }}
              onAnimationEnd={() => setHearts((all) => all.filter((x) => x.id !== h.id))}
            >
              ♥
            </span>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={buttonClass('work')}
          onClick={() => {
            setLikes(likes + 1)
            heart()
          }}
        >
          送一顆愛心
        </button>
        <button type="button" className={buttonClass('secondary')} onClick={() => setChoice(!paused)}>
          {paused ? '繼續直播' : '暫停直播'}
        </button>
        <span className="text-soft text-[14px]" role="status">
          {likes ? `你送了 ${likes} 顆` : ''}
        </span>
      </div>
      <ul className="mt-5">
        {PRODUCTS.map((item) => (
          <li key={item} className="border-line flex items-center justify-between border-t py-2">
            <span className="font-medium">{item}</span>
            <button type="button" className={buttonClass('secondary')} onClick={() => setProduct(item)}>
              看看{item}
            </button>
          </li>
        ))}
      </ul>
      <p className="min-h-[3.6em] pt-2" role="status">
        {product ? `你點了「${product}」。直播不用離開，邊看邊買。（示範，不會真的下單）` : ''}
      </p>
      <DemoNote>主播、觀眾和商品都是虛構的。</DemoNote>
    </div>
  )
}
