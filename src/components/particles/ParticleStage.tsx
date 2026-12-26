'use client'

import { useEffect, useRef } from 'react'
import ParticleArt from '@/components/ui/ParticleArt'
import type { CloudSource, ShapeName } from '@/lib/shapes'
import type { ParticleHandle, Pose } from './engine'
import MotionToggle from './MotionToggle'

/** 開場聚合每次造訪只播一次。 */
const INTRO_KEY = 'hao-intro'

/** 先確認有 WebGL，沒有的裝置就不必下載 three.js。three.js 只支援 WebGL 2。 */
function hasWebGL() {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

function playIntroOnce() {
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return false
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    // 無法儲存時照常播放。
  }
  return true
}

/**
 * 一塊粒子舞台。外層容器要是 `relative`：canvas 鋪滿它，形狀落在 `className` 指定的區域。
 * 沒有 JavaScript、沒有 WebGL 或要求減少動態時顯示靜態圖。
 */
export default function ParticleStage({
  shape,
  source,
  label,
  className,
  pose = 'sway',
  intro = false,
  fallback = true,
}: {
  shape: ShapeName
  /** 自訂形狀（可拖曳的版型）；`shape` 仍用來挑靜態圖。 */
  source?: CloudSource
  label: string
  className: string
  pose?: Pose
  /** 首次造訪播放開場聚合。 */
  intro?: boolean
  /** 頁面自己有靜態畫面時關掉靜態圖。 */
  fallback?: boolean
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const handle = useRef<ParticleHandle>(undefined)
  const current = useRef({ shape, source })

  useEffect(() => {
    const host = hostRef.current
    const stage = stageRef.current
    const surface = host?.parentElement
    if (!host || !stage || !surface) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let generation = 0
    let timer: number | undefined
    let idle: number | undefined
    const off = () => {
      handle.current?.dispose()
      handle.current = undefined
      surface.dataset.particles = 'off'
    }

    const load = async () => {
      const mine = ++generation
      try {
        const { mountParticles } = await import('./engine')
        if (mine !== generation) return
        handle.current = mountParticles({
          host,
          stage,
          surface,
          pose,
          source: current.current.source ?? current.current.shape,
          intro: intro && playIntroOnce(),
          onLost: off,
        })
      } catch (error) {
        // 建立失敗（或下載失敗）就顯示靜態圖。
        console.warn('無法顯示 3D 粒子，改用靜態圖。', error)
        surface.dataset.particles = 'off'
      }
    }

    const stop = () => {
      generation++
      window.clearTimeout(timer)
      if (idle !== undefined) window.cancelIdleCallback?.(idle)
      handle.current?.dispose()
      handle.current = undefined
    }

    // 等標題先畫出來、瀏覽器有空了才下載 three.js。
    const start = () => {
      stop()
      if (reduced.matches) return
      if (!hasWebGL()) return off()
      if (window.requestIdleCallback) {
        idle = window.requestIdleCallback(() => void load(), { timeout: 2000 })
      } else {
        timer = window.setTimeout(() => void load(), 200)
      }
    }

    start()
    reduced.addEventListener('change', start)
    return () => {
      reduced.removeEventListener('change', start)
      stop()
    }
  }, [pose, intro])

  useEffect(() => {
    const burst = current.current.shape !== shape
    if (!burst && current.current.source === source) return
    current.current = { shape, source }
    handle.current?.morph(source ?? shape, burst)
  }, [shape, source])

  return (
    <>
      {/* canvas 鋪滿整個容器，粒子散開時不會被裁掉。 */}
      <div ref={hostRef} aria-hidden="true" className="absolute inset-0 [&>canvas]:block" />
      {/* 形狀的位置和大小：版面先留好，載入前後不會跳動。 */}
      <div
        ref={stageRef}
        role="img"
        aria-label={label}
        className={`pointer-events-none ${className}`}
      >
        {fallback ? <ParticleArt name={shape} className="hero-static size-full" /> : null}
      </div>
      <MotionToggle />
    </>
  )
}
