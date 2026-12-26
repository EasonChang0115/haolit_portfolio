/**
 * 粒子圖形的形狀：輸入 0–1 的座標，回傳該點是否在圖形內。
 * 沿用定案設計稿（Figma）的函式，首屏 3D 粒子和靜態圖共用同一份。
 */
export type Shape = (u: number, v: number) => boolean

/** 「HAO」字樣的寬高比。 */
export const HAO_ASPECT = 2.96

export const hao: Shape = (u, v) => {
  const x = u * HAO_ASPECT
  if (x < 0.78) return x < 0.21 || x > 0.57 || Math.abs(v - 0.5) < 0.095
  if (x < 0.88) return false
  if (x < 1.82) {
    const q = Math.abs(x - 1.35)
    const o = 0.12 + v * 0.35
    return q < o && (q > o - 0.225 || (v > 0.6 && v < 0.78))
  }
  const a = (x - 2.45) / 0.51
  const b = (v - 0.5) / 0.5
  const c = (x - 2.45) / 0.29
  const e = (v - 0.5) / 0.31
  return a * a + b * b < 1 && c * c + e * e > 1
}

const rect = (u: number, v: number, x: number, y: number, w: number, h: number) =>
  u > x && u < x + w && v > y && v < y + h
const circle = (u: number, v: number, x: number, y: number, r: number) =>
  (u - x) ** 2 + (v - y) ** 2 < r * r

/** 六件作品的圖形，鍵值是作品的 slug。 */
export const workShapes: Record<string, Shape> = {
  // 冒熱氣的碗
  homeri: (u, v) =>
    (v > 0.5 && circle(u, v, 0.5, 0.5, 0.4)) ||
    rect(u, v, 0.06, 0.44, 0.88, 0.045) ||
    [0.34, 0.5, 0.66].some(
      (x) => v > 0.1 && v < 0.37 && Math.abs(u - x - 0.035 * Math.sin(v * 24)) < 0.02,
    ),
  // 四格視訊畫面
  swise: (u, v) =>
    [
      [0.08, 0.08],
      [0.55, 0.08],
      [0.08, 0.55],
      [0.55, 0.55],
    ].some(
      ([x, y]) =>
        rect(u, v, x, y, 0.37, 0.37) &&
        !circle(u, v, x + 0.185, y + 0.14, 0.065) &&
        !(v > y + 0.23 && v < y + 0.32 && Math.abs(u - x - 0.185) < 0.11),
    ),
  // 播放鍵
  kaumaru: (u, v) => {
    const d = Math.hypot(u - 0.5, v - 0.5)
    return (d < 0.46 && d > 0.38) || (u > 0.4 && u < 0.7 && Math.abs(v - 0.5) < (0.7 - u) * 0.62)
  },
  // 兩張牌
  jundoupai: (u, v) => {
    const card = (x: number, y: number, angle: number) => {
      const c = Math.cos(angle)
      const s = Math.sin(angle)
      const X = (u - x) * c + (v - y) * s
      const Y = -(u - x) * s + (v - y) * c
      return [
        Math.abs(X) < 0.2 && Math.abs(Y) < 0.3,
        Math.abs(X) < 0.16 && Math.abs(Y) < 0.26,
        Math.abs(X) / 0.09 + Math.abs(Y) / 0.13 < 1,
      ] as const
    }
    const back = card(0.62, 0.5, 0.24)
    const front = card(0.38, 0.5, -0.2)
    return front[0] ? !front[1] || front[2] : back[0] && (!back[1] || back[2])
  },
  // 上衣版型
  'pattern-go': (u, v) => {
    const x = Math.abs(u - 0.5)
    const body = x < 0.24 && v > 0.14 && v < 0.9
    const sleeve = x >= 0.2 && x < 0.45 && v > 0.14 + (x - 0.2) * 0.75 && v < 0.4 + (x - 0.2) * 0.45
    return (
      (body || sleeve) &&
      !circle(u, v, 0.5, 0.12, 0.1) &&
      !(x < 0.008 && v > 0.25) &&
      !(Math.abs(v - 0.62) < 0.01 && x < 0.24)
    )
  },
  // 翻開的書
  liangshishu: (u, v) => {
    const x = Math.abs(u - 0.5)
    const top = 0.24 + 0.09 * Math.sin(x * 6.6)
    return (
      x > 0.02 &&
      x < 0.45 &&
      v > top - 0.02 &&
      v < top + 0.5 &&
      !([0.17, 0.27, 0.37].some((y) => Math.abs(v - top - y) < 0.018) && x > 0.09 && x < 0.38)
    )
  },
}
