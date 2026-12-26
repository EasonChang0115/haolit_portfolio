'use client'

import { useEffect, useRef } from 'react'
import ParticleArt from '@/components/ui/ParticleArt'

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

export default function HeroParticles() {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const stage = stageRef.current
    const surface = host?.parentElement
    if (!host || !stage || !surface) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dispose: (() => void) | undefined
    let generation = 0
    let timer: number | undefined
    let idle: number | undefined

    const load = async () => {
      const current = ++generation
      try {
        const { mountParticles } = await import('./particles')
        if (current !== generation) return
        dispose = mountParticles({ host, stage, surface, intro: playIntroOnce() })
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
      dispose?.()
      dispose = undefined
    }

    // 等標題先畫出來、瀏覽器有空了才下載 three.js。
    const start = () => {
      stop()
      if (reduced.matches) return
      if (!hasWebGL()) {
        surface.dataset.particles = 'off'
        return
      }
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
  }, [])

  return (
    <>
      {/* canvas 鋪滿首屏，粒子散開時不會被裁掉。 */}
      <div ref={hostRef} aria-hidden="true" className="absolute inset-0 [&>canvas]:block" />
      {/* 字樣的位置和大小：版面先留好，載入前後不會跳動。 */}
      <div
        ref={stageRef}
        role="img"
        aria-label="粒子組成的立體 HAO"
        className="pointer-events-none absolute bottom-11 left-1/2 aspect-[2.96] w-[min(330px,84.6vw)] -translate-x-1/2 md:w-[min(1030px,71.5vw)]"
      >
        <ParticleArt name="hao" className="hero-static size-full" />
      </div>
    </>
  )
}
