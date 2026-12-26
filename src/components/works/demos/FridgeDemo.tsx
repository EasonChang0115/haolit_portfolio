'use client'

import { useState } from 'react'
import ParticleStage from '@/components/particles/ParticleStage'
import { almost, type Ingredient, INGREDIENTS, pickDish } from '@/lib/demos/recipes'
import DemoNote from './DemoNote'

/** 選冰箱裡的食材，粒子聚成做得出來的那道菜。 */
export default function FridgeDemo() {
  const [selected, setSelected] = useState<Ingredient[]>([])
  const dish = pickDish(selected)
  const close = dish ? undefined : almost(selected)

  const toggle = (item: Ingredient) =>
    setSelected((all) => (all.includes(item) ? all.filter((i) => i !== item) : [...all, item]))

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[5fr_7fr]">
      <div>
        <fieldset>
          <legend className="mb-3 font-bold">冰箱裡有什麼？</legend>
          <div className="flex flex-wrap gap-3">
            {INGREDIENTS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={selected.includes(item)}
                onClick={() => toggle(item)}
                className="border-line aria-pressed:border-work aria-pressed:bg-work aria-pressed:text-on min-h-12 cursor-pointer rounded-full border-2 px-5 text-[20px] font-medium"
              >
                {item}
              </button>
            ))}
          </div>
        </fieldset>
        <p role="status" className="mt-8 text-[clamp(28px,3.2vw,44px)] leading-tight font-black">
          {dish ? dish.name : '今天煮什麼？'}
        </p>
        <p className="mt-2 min-h-[1.8em]">
          {dish
            ? `用到${dish.needs.join('、')}。`
            : close
              ? `再加${close.missing}，就能煮${close.dish.name}。`
              : '挑幾樣食材看看。'}
        </p>
        <div className="mt-5">
          <DemoNote>菜色是事先寫好的家常菜，沒有呼叫 AI。</DemoNote>
        </div>
      </div>
      <div className="relative h-[360px] md:h-[520px]">
        <ParticleStage
          shape={dish?.shape ?? 'homary'}
          label={dish ? `粒子組成的${dish.name}` : '粒子組成的一碗飯'}
          className="absolute inset-x-4 top-14 bottom-4"
        />
      </div>
    </div>
  )
}
