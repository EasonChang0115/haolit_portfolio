'use client'

import { useEffect, useRef, useState } from 'react'
import { bezier, casteljau, type Point } from '@/lib/bezier'

const CONTROL: Point[] = [
  [0.08, 0.82],
  [0.24, 0.1],
  [0.7, 0.06],
  [0.92, 0.78],
]

function draw(canvas: HTMLCanvasElement, t: number) {
  const context = canvas.getContext('2d')
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!context || !w) return
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.width = w * ratio
  canvas.height = h * ratio
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  const style = getComputedStyle(canvas)
  const color = (name: string) => style.getPropertyValue(name).trim()

  const line = (points: Point[], stroke: string, width: number, alpha = 1) => {
    context.globalAlpha = alpha
    context.strokeStyle = stroke
    context.lineWidth = width
    context.beginPath()
    points.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)))
    context.stroke()
    context.globalAlpha = 1
  }
  const dot = ([x, y]: Point, fill: string, radius: number) => {
    context.fillStyle = fill
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
  }

  const q = CONTROL.map(([x, y]): Point => [x * w, y * h])
  const levels = casteljau(q, t)
  line(q, color('--ink'), 1, 0.3)
  line(levels[1], color('--p1'), 1.5)
  line(levels[2], color('--p3'), 1.5)

  // 還沒畫到的部分用散點表示。
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  context.fillStyle = color('--p2')
  for (let i = 0; i < 2200; i++) {
    const u = random()
    const dx = random() - 0.5
    const dy = random() - 0.5
    if (u < t) continue
    const [x, y] = bezier(q, u)
    context.fillRect(x + dx * 12, y + dy * 12, 1.6, 1.6)
  }
  line(
    Array.from({ length: 101 }, (_, i) => bezier(q, (t * i) / 100)),
    color('--ink'),
    Math.max(5, w * 0.008),
  )
  q.forEach((p) => dot(p, color('--ink'), 6))
  levels[1].forEach((p) => dot(p, color('--p1'), 5))
  levels[2].forEach((p) => dot(p, color('--p3'), 5))
  dot(levels[3][0], color('--gold'), 11)
}

/** 貝茲曲線的作圖過程，滑桿控制筆尖走到哪。 */
export default function BezierDemo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [value, setValue] = useState(620)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const paint = () => draw(element, value / 1000)
    paint()
    const size = new ResizeObserver(paint)
    size.observe(element)
    const theme = new MutationObserver(paint)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => {
      size.disconnect()
      theme.disconnect()
    }
  }, [value])

  return (
    <>
      <canvas
        ref={canvas}
        role="img"
        aria-label="四個控制點畫出一條貝茲曲線的作圖過程"
        className="block h-[clamp(300px,44vw,560px)] w-full"
      />
      <div className="wrap">
        <input
          type="range"
          min="0"
          max="1000"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label="移動畫筆的位置"
          className="accent-gold h-11 w-full cursor-pointer"
        />
        <p className="text-soft text-[14px]">拖滑桿看筆尖怎麼走。網站上的示範，不是原產品程式。</p>
      </div>
    </>
  )
}
