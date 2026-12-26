/**
 * 上衣版型（右半邊，左半邊鏡射）。座標：x 是離中線的距離，y 向下。
 * 網站上的示範，不是 Pattern Go 的原始碼。
 */
import { bezier, bezierLength, type Point } from './bezier.ts'

export const PATTERN: readonly Point[] = [
  [0, 46], [30, 44], [46, 16], [112, 36], [84, 84], [92, 122],
  [118, 130], [96, 210], [112, 300], [60, 312], [0, 312],
]

/** 每段曲線用到的四個控制點。 */
const SEGMENTS = [[0, 1, 1, 2], [2, 2, 3, 3], [3, 4, 5, 6], [6, 7, 7, 8], [8, 9, 9, 10]]
/** 各段分到的粒子比例。 */
const SHARE = [1.2, 1.4, 2.4, 3, 2]
/** 可以拖曳的控制點。 */
export const HANDLES = [1, 4, 5, 7, 9]
export const HANDLE_NAMES: Record<number, string> = {
  1: '領口',
  4: '袖圈上緣',
  5: '袖圈下緣',
  7: '腰線',
  9: '下襬',
}
/** 畫面範圍，SVG 的 viewBox 和粒子共用。 */
export const VIEW = { x: -180, y: -20, width: 360, height: 360 }

export const segment = (points: readonly Point[], i: number): Point[] =>
  SEGMENTS[i].map((k) => points[k])

export const clampHandle = ([x, y]: Point): Point => [
  Math.max(4, Math.min(165, x)),
  Math.max(-8, Math.min(335, y)),
]

/** 袖圈長度（示範用的換算：5 個畫面單位當 1 公分）。 */
export const armholeCm = (points: readonly Point[]) => bezierLength(segment(points, 2)) * 0.2

/** 整個版型外框的 SVG 路徑。 */
export function outlinePath(points: readonly Point[]) {
  const side = (m: 1 | -1) =>
    SEGMENTS.map((_, i) => {
      const [a, b, c, d] = segment(points, i).map(([x, y]) => `${x * m} ${y}`)
      return `M${a}C${b} ${c} ${d}`
    }).join('')
  return side(1) + side(-1)
}

/** 粒子沿著曲線排，少部分往中線填滿。回傳以畫面中心為原點、y 向上的座標。 */
export function patternPoints(points: readonly Point[], count: number) {
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const total = SHARE.reduce((a, b) => a + b, 0)
  const out = new Float32Array(count * 3)
  const cy = VIEW.y + VIEW.height / 2
  for (let i = 0; i < count; i++) {
    let r = random() * total
    let g = 0
    while (g < SHARE.length - 1 && r > SHARE[g]) r -= SHARE[g++]
    const [a, b] = bezier(segment(points, g), random())
    const j = random() < 0.72 ? 1 : random() ** 0.5
    const spread = j < 1 ? 5 : 3.2
    const x = (i % 2 ? 1 : -1) * a * j + (random() - 0.5) * spread
    const y = (j < 1 ? b * j + 170 * (1 - j) : b) + (random() - 0.5) * spread
    out.set([x, cy - y, (random() - 0.5) * 6], i * 3)
  }
  return out
}
