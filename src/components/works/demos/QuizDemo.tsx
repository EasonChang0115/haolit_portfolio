'use client'

import { useEffect, useRef, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import DemoNote from './DemoNote'

const LIMIT = 20
const QUESTION = '一個三角形有兩個角是 50 度和 60 度，第三個角是幾度？'
const OPTIONS = [60, 70, 80, 110]
const ANSWER = 70

type State =
  | { step: 'ready' }
  | { step: 'running' }
  | { step: 'done'; choice?: number; seconds: number }

/** 限時做一題，作答後換到老師後台看作答時間和對錯。 */
export default function QuizDemo() {
  const [state, setState] = useState<State>({ step: 'ready' })
  const [left, setLeft] = useState(LIMIT)
  const started = useRef(0)
  const result = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (state.step !== 'running') return
    const timer = window.setInterval(() => {
      const seconds = (performance.now() - started.current) / 1000
      setLeft(Math.max(0, Math.ceil(LIMIT - seconds)))
      if (seconds >= LIMIT) setState({ step: 'done', seconds: LIMIT })
    }, 200)
    return () => window.clearInterval(timer)
  }, [state.step])

  useEffect(() => {
    if (state.step === 'done') result.current?.focus()
  }, [state.step])

  // 用事件的時間戳，和 performance.now() 是同一個時鐘。
  const start = (event: { timeStamp: number }) => {
    started.current = event.timeStamp
    setLeft(LIMIT)
    setState({ step: 'running' })
  }
  const answer = (choice: number, at: number) =>
    setState({
      step: 'done',
      choice,
      seconds: Math.min(LIMIT, (at - started.current) / 1000),
    })

  if (state.step === 'done') {
    const verdict = state.choice === undefined ? '沒作答' : state.choice === ANSWER ? '答對' : '答錯'
    return (
      <div>
        <h3 ref={result} tabIndex={-1} className="type-section outline-none">
          老師的後台
        </h3>
        <p className="mt-2">{QUESTION}</p>
        <dl className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <dt className="text-soft text-[14px]">作答時間</dt>
            <dd className="text-work text-[clamp(56px,8vw,104px)] leading-none font-black tracking-[-0.05em] tabular-nums">
              {state.seconds.toFixed(1)}
              <span className="text-ink ml-2 text-[20px] font-medium tracking-normal">秒</span>
            </dd>
          </div>
          <div>
            <dt className="text-soft text-[14px]">學生選了</dt>
            <dd className="text-[36px] font-bold">
              {state.choice === undefined ? '沒有選' : `${state.choice} 度`}
            </dd>
          </div>
          <div>
            <dt className="text-soft text-[14px]">對錯</dt>
            <dd className="text-[36px] font-bold">{verdict}</dd>
          </div>
        </dl>
        <button type="button" className={buttonClass('secondary', 'mt-8')} onClick={start}>
          回到學生端，再做一次
        </button>
        <div className="mt-4">
          <DemoNote>{`正確答案是 ${ANSWER} 度。`}</DemoNote>
        </div>
      </div>
    )
  }

  const running = state.step === 'running'
  return (
    <div>
      <p className="text-soft text-[14px]">學生端</p>
      <p className="mt-2 max-w-[22em] text-[clamp(21px,2.4vw,30px)] leading-snug font-bold">
        {QUESTION}
      </p>
      <p className="mt-6 text-[56px] leading-none font-thin tabular-nums" role="timer">
        {left} <span className="text-[17px] font-medium">秒</span>
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            disabled={!running}
            onClick={(event) => answer(option, event.timeStamp)}
            className="border-line enabled:hover:border-work min-h-16 cursor-pointer rounded-2xl border-2 text-[24px] font-bold disabled:cursor-default disabled:opacity-45"
          >
            {option} 度
          </button>
        ))}
      </div>
      {running ? null : (
        <button type="button" className={buttonClass('work', 'mt-6')} onClick={start}>
          開始作答（限時 {LIMIT} 秒）
        </button>
      )}
      <div className="mt-4">
        <DemoNote>作答後會換到老師的畫面。</DemoNote>
      </div>
    </div>
  )
}
