/** homary 頁面的示範：幾道事先寫好的家常菜，不呼叫 AI。 */
import type { ShapeName } from '../shapes.ts'

export const INGREDIENTS = ['雞蛋', '番茄', '青蔥', '白飯', '豆腐', '高麗菜'] as const
export type Ingredient = (typeof INGREDIENTS)[number]

export interface Dish {
  name: string
  needs: Ingredient[]
  shape: ShapeName
}

export const DISHES: Dish[] = [
  { name: '蔥花蛋炒飯', needs: ['白飯', '雞蛋', '青蔥'], shape: 'dish-fried-rice' },
  { name: '番茄炒蛋', needs: ['番茄', '雞蛋'], shape: 'dish-stirfry' },
  { name: '番茄豆腐湯', needs: ['番茄', '豆腐'], shape: 'dish-soup' },
  { name: '蔥燒豆腐', needs: ['豆腐', '青蔥'], shape: 'dish-tofu' },
  { name: '高麗菜炒蛋', needs: ['高麗菜', '雞蛋'], shape: 'dish-stirfry' },
  { name: '高麗菜飯', needs: ['高麗菜', '白飯'], shape: 'dish-fried-rice' },
  { name: '蔥花蛋', needs: ['雞蛋', '青蔥'], shape: 'dish-stirfry' },
  { name: '蛋花湯', needs: ['雞蛋'], shape: 'dish-soup' },
]

/** 做得出來的菜裡，用到最多食材的那道；一樣多就照清單順序。 */
export function pickDish(selected: readonly Ingredient[]): Dish | undefined {
  const ready = DISHES.filter((dish) => dish.needs.every((need) => selected.includes(need)))
  return ready.sort((a, b) => b.needs.length - a.needs.length)[0]
}

/** 還做不出菜時，只差一樣就能煮的那道。 */
export function almost(selected: readonly Ingredient[]) {
  for (const dish of DISHES) {
    const missing = dish.needs.filter((need) => !selected.includes(need))
    if (missing.length === 1 && dish.needs.length > 1 && selected.some((s) => dish.needs.includes(s)))
      return { dish, missing: missing[0] }
  }
}
