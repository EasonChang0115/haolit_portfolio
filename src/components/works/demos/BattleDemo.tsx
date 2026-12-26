'use client'

import { useEffect, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import { decide, judge, type Unit, UNIT_NAMES, UNITS } from '@/lib/demos/rps'
import { applyTurns, inSync, lastSeq, missedTurns, type Turn } from '@/lib/demos/sync'
import DemoNote from './DemoNote'

/** 斷線期間代打幾回合。 */
const AWAY_TURNS = 2
const RESULT = { win: '你贏', lose: '你輸', draw: '平手' }

function Board({ title, turns }: { title: string; turns: Turn[] }) {
  return (
    <div>
      <h3 className="text-[17px] font-bold">{title}</h3>
      <ol className="mt-2 min-h-[210px] text-[15px] tabular-nums">
        {turns.length ? null : <li className="text-soft border-line border-t py-2">還沒出兵</li>}
        {turns.slice(-5).map((turn) => (
          <li key={turn.seq} className="border-line border-t py-2">
            <span className="text-soft">第 {turn.seq} 回合</span>
            <br />
            {UNIT_NAMES[turn.you]} 對 {UNIT_NAMES[turn.foe]}，{RESULT[judge(turn.you, turn.foe)]}
            {turn.auto ? '（代打）' : ''}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** 和電腦出兵，示範「記住出牌習慣」和斷線重連後補回合。 */
export default function BattleDemo() {
  const [log, setLog] = useState<Turn[]>([])
  const [view, setView] = useState<Turn[]>([])
  const [online, setOnline] = useState(true)
  const [reason, setReason] = useState('你先出兵，我會記住你的習慣。')
  const [restored, setRestored] = useState(0)

  const resolve = (all: Turn[], you: Unit, auto?: boolean) => {
    const choice = decide(all.map((turn) => turn.you))
    setReason(choice.reason)
    return [...all, { seq: lastSeq(all) + 1, you, foe: choice.move, auto }]
  }

  const play = (unit: Unit) => {
    const next = resolve(log, unit)
    setRestored(0)
    setLog(next)
    setView(applyTurns(view, missedTurns(next, lastSeq(view))))
  }

  // 斷線時對戰沒有停：電腦代打，只有伺服器的紀錄往前走。
  const away = log.length - lastSeq(view)
  useEffect(() => {
    if (online || away >= AWAY_TURNS) return
    const timer = window.setTimeout(() => {
      setLog((all) => resolve(all, UNITS[Math.floor(Math.random() * UNITS.length)], true))
    }, 900)
    return () => window.clearTimeout(timer)
  }, [online, away])

  const reconnect = () => {
    const missed = missedTurns(log, lastSeq(view))
    setRestored(missed.length)
    setView(applyTurns(view, missed))
    setOnline(true)
  }

  const same = inSync(view, log)
  const latest = view.at(-1)

  return (
    <div className="grid gap-12 lg:grid-cols-[6fr_5fr] lg:gap-16">
      <div>
        <div className="flex flex-wrap gap-3">
          {UNITS.map((unit) => (
            <button
              key={unit}
              type="button"
              disabled={!online}
              onClick={() => play(unit)}
              className="border-work hover:bg-work hover:text-on min-h-24 min-w-24 flex-1 cursor-pointer rounded-2xl border-2 text-[clamp(24px,3vw,36px)] font-black disabled:cursor-default disabled:opacity-40"
              aria-label={`出${UNIT_NAMES[unit]}`}
            >
              {UNIT_NAMES[unit]}
            </button>
          ))}
        </div>
        <p className="text-soft mt-3 text-[15px]">騎兵剋弓兵、弓兵剋步兵、步兵剋騎兵。</p>
        <div role="status" className="mt-6 min-h-[120px]">
          {latest ? (
            <p className="text-[clamp(22px,2.6vw,32px)] leading-snug font-bold">
              {UNIT_NAMES[latest.you]} 對 {UNIT_NAMES[latest.foe]}，
              <span className="text-work">{RESULT[judge(latest.you, latest.foe)]}</span>
            </p>
          ) : null}
          <p className="mt-2">電腦的理由：{reason}</p>
        </div>
        <DemoNote>這裡用的是很簡單的習慣統計。</DemoNote>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-4">
          <Board title={online ? '你的畫面' : '你的畫面（斷線中）'} turns={view} />
          <Board title="伺服器紀錄" turns={log} />
        </div>
        <p className="mt-3 font-bold" role="status">
          {same
            ? restored
              ? `已補回 ${restored} 個回合，兩邊畫面一致。`
              : '兩邊畫面一致。'
            : `你的畫面少了 ${away} 個回合。`}
        </p>
        <button
          type="button"
          className={buttonClass('work', 'mt-4')}
          onClick={online ? () => {
            setRestored(0)
            setOnline(false)
          } : reconnect}
          disabled={!online && away < AWAY_TURNS}
        >
          {online ? '斷線（電腦代打兩回合）' : '重新連線，補回回合'}
        </button>
      </div>
    </div>
  )
}
