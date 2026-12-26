'use client'

import { type KeyboardEvent, type PointerEvent, type ReactNode, useMemo, useRef, useState } from 'react'
import ParticleStage from '@/components/particles/ParticleStage'
import type { Point } from '@/lib/bezier'
import {
  armholeCm,
  clampHandle,
  HANDLE_NAMES,
  HANDLES,
  outlinePath,
  PATTERN,
  VIEW,
} from '@/lib/pattern'
import { patternCloud } from '@/lib/shapes'
import DemoNote from './DemoNote'

/** 可拖曳的版型：粒子沿著貝茲曲線排，拖控制點就改版型。 */
export default function PatternHero({ children }: { children: ReactNode }) {
  const [points, setPoints] = useState<readonly Point[]>(PATTERN)
  const area = useRef<HTMLDivElement>(null)
  const source = useMemo(() => patternCloud(points), [points])

  const move = (index: number, to: Point) =>
    setPoints((all) => all.map((p, i) => (i === index ? clampHandle(to) : p)))

  const drag = (index: number) => (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !area.current) return
    const box = area.current.getBoundingClientRect()
    const scale = Math.min(box.width / VIEW.width, box.height / VIEW.height)
    move(index, [
      (event.clientX - box.left - box.width / 2) / scale + VIEW.x + VIEW.width / 2,
      (event.clientY - box.top - box.height / 2) / scale + VIEW.y + VIEW.height / 2,
    ])
  }

  const keys = (index: number) => (event: KeyboardEvent) => {
    const step = event.shiftKey ? 12 : 4
    const delta: Record<string, Point> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const d = delta[event.key]
    if (!d) return
    event.preventDefault()
    move(index, [points[index][0] + d[0], points[index][1] + d[1]])
  }

  return (
    <section
      data-hero
      className="relative flex min-h-[800px] flex-col justify-end overflow-hidden md:min-h-[clamp(780px,100svh,940px)]"
    >
      <ParticleStage
        shape="pattern-go"
        source={source}
        pose="flat"
        fallback={false}
        label="粒子組成的服裝版型"
        className="pattern-area"
      />
      <div ref={area} className="pattern-area">
        <svg
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
          className="pointer-events-none size-full overflow-visible"
          aria-hidden="true"
          fill="none"
        >
          <path d={outlinePath(points)} className="pattern-outline" />
          <path
            d={[[0, 1], [1, 2], [3, 4], [5, 6], [6, 7], [7, 8], [8, 9]]
              .map(([a, b]) => `M${points[a].join(' ')}L${points[b].join(' ')}`)
              .join('')}
            stroke="var(--gold)"
            strokeOpacity="0.7"
          />
          {points.map(([x, y], i) =>
            HANDLES.includes(i) ? null : <circle key={i} cx={x} cy={y} r="3.5" fill="var(--ink)" />,
          )}
        </svg>
        {HANDLES.map((i) => (
          <button
            key={i}
            type="button"
            className="pattern-handle"
            style={{
              left: `${((points[i][0] - VIEW.x) / VIEW.width) * 100}%`,
              top: `${((points[i][1] - VIEW.y) / VIEW.height) * 100}%`,
            }}
            aria-label={`${HANDLE_NAMES[i]}控制點，用方向鍵移動`}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={drag(i)}
            onKeyDown={keys(i)}
          />
        ))}
      </div>

      <div className="wrap pointer-events-none absolute inset-x-0 top-[68px] md:top-[100px]">
        <p className="text-soft max-w-[13em] text-[15px]">
          拖曳黃點，粒子會跟著改版型
          <span
            className="text-gold block text-[20px] font-medium tabular-nums"
            aria-live="polite"
          >
            袖圈長度 {armholeCm(points).toFixed(1)} cm
          </span>
        </p>
      </div>
      <div className="wrap pointer-events-none relative pb-8">
        {children}
        <DemoNote />
      </div>
    </section>
  )
}
