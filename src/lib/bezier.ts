/** 貝茲曲線的計算。版型、作圖示範和粒子形狀共用。 */
export type Point = readonly [number, number]

export const lerp = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]

/**
 * De Casteljau 作圖的每一層：第 0 層是控制點，之後每層在相鄰兩點之間取比例 t，
 * 最後一層只剩一點，就是曲線上的位置。
 */
export function casteljau(points: readonly Point[], t: number): Point[][] {
  const levels = [[...points]]
  while (levels[levels.length - 1].length > 1) {
    const last = levels[levels.length - 1]
    levels.push(last.slice(1).map((p, i) => lerp(last[i], p, t)))
  }
  return levels
}

export function bezier(points: readonly Point[], t: number): Point {
  const levels = casteljau(points, t)
  return levels[levels.length - 1][0]
}

/** 用折線近似曲線長度。 */
export function bezierLength(points: readonly Point[], steps = 60) {
  let length = 0
  let last = points[0]
  for (let i = 1; i <= steps; i++) {
    const p = bezier(points, i / steps)
    length += Math.hypot(p[0] - last[0], p[1] - last[1])
    last = p
  }
  return length
}
