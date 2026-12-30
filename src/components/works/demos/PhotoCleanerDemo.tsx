'use client'

import { useState } from 'react'
import ParticleStage from '@/components/particles/ParticleStage'
import DemoNote from './DemoNote'

export default function PhotoCleanerDemo() {
  const [grouped, setGrouped] = useState(false)
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[4fr_7fr]">
      <div>
        <p className="mb-5 max-w-[23em]">同一個風景拍了好幾張。試著把它們收成一組，再挑選想保留的照片。</p>
        <button
          type="button"
          aria-pressed={grouped}
          onClick={() => setGrouped((value) => !value)}
          className="border-work text-work hover:bg-work hover:text-on min-h-12 cursor-pointer rounded-full border-2 px-6 py-2 font-bold"
        >
          {grouped ? '重新攤開照片' : '把相似照片放一起'}
        </button>
        <p role="status" className="mt-5 font-medium">
          {grouped ? '3 張相似照片，收成一組。' : '3 張照片，等你整理。'}
        </p>
        <div className="mt-5"><DemoNote>這是粒子示意，不會讀取照片或執行刪除。減少動態模式下顯示靜態圖。</DemoNote></div>
      </div>
      <div className="relative h-[330px] touch-pan-y md:h-[480px]">
        <ParticleStage
          shape={grouped ? 'photo-cleaner-grouped' : 'photo-cleaner'}
          label={grouped ? '粒子組成三張疊好的山景照片' : '粒子組成三張攤開的山景照片'}
          className="absolute inset-x-4 top-8 bottom-4"
        />
      </div>
    </div>
  )
}
