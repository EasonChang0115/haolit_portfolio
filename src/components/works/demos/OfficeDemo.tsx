'use client'

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import DemoNote from './DemoNote'

/** 平面圖座標：寬 100、高 75。 */
const HEIGHT = 75
const HEARING = 21
const START = { x: 46, y: 58 }

const COLLEAGUES = [
  {
    name: '美咲',
    lang: 'ja',
    x: 20,
    y: 24,
    lines: [
      { original: 'この画面、少し見てもらえますか？', text: '可以幫我看一下這個畫面嗎？' },
      { text: '好啊，分享給我看。', mine: true },
      { original: 'ありがとうございます。すぐ共有しますね。', text: '謝謝，我馬上分享。' },
    ],
  },
  {
    name: 'Alex',
    lang: 'en',
    x: 79,
    y: 30,
    lines: [
      { original: 'Do you have a minute to talk about the release?', text: '有空聊一下這次上線嗎？' },
      { text: '可以，現在就聊。', mine: true },
      { original: 'Great. No meeting invite needed.', text: '太好了，不用另外約會議。' },
    ],
  },
]

/** 拖「你」走近同事：進到聽得到的距離就連線，對話一句句出現並翻成中文。 */
export default function OfficeDemo() {
  const [you, setYou] = useState(START)
  const [shown, setShown] = useState(0)
  const floor = useRef<HTMLDivElement>(null)

  const near = COLLEAGUES.find((c) => Math.hypot(c.x - you.x, c.y - you.y) < HEARING)
  const [talking, setTalking] = useState<string>()
  // 換對象時從第一句重新開始。
  if (talking !== near?.name) {
    setTalking(near?.name)
    setShown(0)
  }

  useEffect(() => {
    if (!near || shown >= near.lines.length) return
    const timer = window.setTimeout(() => setShown(shown + 1), shown ? 1500 : 500)
    return () => window.clearTimeout(timer)
  }, [near, shown])

  const move = (x: number, y: number) =>
    setYou({ x: Math.max(7, Math.min(93, x)), y: Math.max(7, Math.min(HEIGHT - 9, y)) })

  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !floor.current) return
    const box = floor.current.getBoundingClientRect()
    move(
      ((event.clientX - box.left) / box.width) * 100,
      ((event.clientY - box.top) / box.height) * HEIGHT,
    )
  }
  const keys = (event: KeyboardEvent) => {
    const delta = {
      ArrowLeft: [-4, 0],
      ArrowRight: [4, 0],
      ArrowUp: [0, -4],
      ArrowDown: [0, 4],
    }[event.key]
    if (!delta) return
    event.preventDefault()
    move(you.x + delta[0], you.y + delta[1])
  }

  const place = (x: number, y: number) => ({ left: `${x}%`, top: `${(y / HEIGHT) * 100}%` })

  return (
    <div className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:gap-14">
      <div>
        <div ref={floor} className="border-ink relative aspect-[4/3] w-full border-b-2 border-l-2">
          <svg
            viewBox={`0 0 100 ${HEIGHT}`}
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden="true"
            fill="none"
          >
            <path d="M0 0H100V44M52 0V12" stroke="var(--line)" strokeWidth="0.5" />
            {COLLEAGUES.map((c) => (
              <circle
                key={c.name}
                cx={c.x}
                cy={c.y}
                r={HEARING}
                stroke="var(--work)"
                strokeOpacity={near === c ? 0.7 : 0.25}
                strokeWidth="0.35"
                strokeDasharray="1 1.6"
              />
            ))}
            {near ? (
              <path
                className="voice-line"
                d={`M${near.x} ${near.y}Q${(near.x + you.x) / 2 + 6} ${(near.y + you.y) / 2 - 8} ${you.x} ${you.y}`}
                stroke="var(--work)"
                strokeWidth="0.8"
              />
            ) : null}
          </svg>
          {COLLEAGUES.map((c) => (
            <div key={c.name} className="office-person" style={place(c.x, c.y)}>
              <span data-on={near === c} className="office-head">
                {c.name}
              </span>
            </div>
          ))}
          <button
            type="button"
            className="office-person office-you"
            style={place(you.x, you.y)}
            aria-label="你。用方向鍵移動，走近同事就能說話"
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={drag}
            onKeyDown={keys}
          >
            <span data-on={Boolean(near)} className="office-head">
              你
            </span>
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {COLLEAGUES.map((c) => (
            <button
              key={c.name}
              type="button"
              className={buttonClass('secondary')}
              onClick={() => move(c.x + (c.x < 50 ? 12 : -12), c.y + 8)}
            >
              走到 {c.name} 旁邊
            </button>
          ))}
          <button type="button" className={buttonClass('secondary')} onClick={() => setYou(START)}>
            走回座位
          </button>
        </div>
      </div>

      <div>
        <p className="text-[21px] font-bold" role="status">
          {near ? `正在和 ${near.name} 說話` : '還沒走近任何人'}
        </p>
        {near ? null : (
          <p className="text-soft mt-2">把「你」拖到同事旁邊，不用先約會議，就能開口。</p>
        )}
        <ol className="mt-5 space-y-5" aria-live="polite">
          {near?.lines.slice(0, shown).map((line) => (
            <li key={line.text} className={line.mine ? 'text-right' : ''}>
              <p className="text-soft text-[14px]">{line.mine ? '你' : near.name}</p>
              {line.original ? (
                <p lang={near.lang} className="text-soft text-[15px]">
                  {line.original}
                </p>
              ) : null}
              <p className="text-[20px] font-medium">{line.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <DemoNote>同事和對話都是虛構的，翻譯是事先寫好的。</DemoNote>
        </div>
      </div>
    </div>
  )
}
