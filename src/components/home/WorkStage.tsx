'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import ParticleStage from '@/components/particles/ParticleStage'
import { shortName, type Work } from '@/data/works'
import type { ShapeName } from '@/lib/shapes'

/** 手機上舞台貼在頂端時，離它下緣多遠的作品算「正在看」。 */
const READING_LINE = 60

/**
 * 作品清單加粒子舞台。每個名稱都是連到詳細頁的連結：
 * 滑鼠停留或鍵盤聚焦換粒子，點了進頁面；觸控裝置捲到哪個就換哪個。
 */
export default function WorkStage({ works }: { works: Work[] }) {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLOListElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const hover = useRef<number>(undefined)
  const work = works[active]

  useEffect(() => {
    const touch = window.matchMedia('(hover: none), (max-width: 899px)')
    let frame = 0
    const pick = () => {
      frame = 0
      if (!touch.matches || !list.current || !stage.current) return
      const narrow = window.matchMedia('(max-width: 899px)').matches
      const line = narrow
        ? stage.current.getBoundingClientRect().bottom + READING_LINE
        : window.innerHeight / 2
      const distances = [...list.current.children].map((item) => {
        const box = item.getBoundingClientRect()
        return Math.abs(box.top + Math.min(box.height, 120) / 2 - line)
      })
      setActive(distances.indexOf(Math.min(...distances)))
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(pick)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      window.clearTimeout(hover.current)
    }
  }, [])

  return (
    <div data-work={work.slug} className="wrap grid min-[900px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div
        ref={stage}
        className="bg-paper sticky top-[68px] z-10 h-[40svh] min-h-[260px] min-[900px]:order-2 min-[900px]:flex min-[900px]:top-[84px] min-[900px]:h-[calc(100svh-100px)] min-[900px]:max-h-[600px] min-[900px]:flex-col min-[900px]:bg-transparent"
      >
        <div className="relative h-full touch-pan-y min-[900px]:h-auto min-[900px]:flex-1">
          <ParticleStage
            shape={work.slug as ShapeName}
            label={`粒子組成的圖形，代表 ${shortName(work)}`}
            className="absolute inset-x-2 top-10 bottom-4"
          />
        </div>
        <p aria-hidden="true" className="hidden min-h-[7em] max-w-[19em] pt-4 pb-10 min-[900px]:block">
          {work.summary}
        </p>
      </div>

      <ol ref={list} className="pt-4 pb-[24svh] min-[900px]:order-1 min-[900px]:self-center min-[900px]:py-16">
        {works.map((item, i) => (
          <li
            key={item.slug}
            data-work={item.slug}
            className="min-h-[112px] py-1 min-[900px]:min-h-0"
          >
            <h3>
              <Link
                href={`/projects/${item.slug}`}
                data-active={i === active}
                className="work-name"
                onFocus={() => setActive(i)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return
                  window.clearTimeout(hover.current)
                  hover.current = window.setTimeout(() => setActive(i), 110)
                }}
                onPointerLeave={() => window.clearTimeout(hover.current)}
              >
                {shortName(item)}
              </Link>
            </h3>
            <p className="work-note text-soft max-w-[22em] text-[16px]">{item.summary}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
