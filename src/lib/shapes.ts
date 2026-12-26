/**
 * 全站的粒子形狀。3D 引擎和靜態圖（scripts/particle-art.mjs）共用同一份，
 * 所以這裡不能碰 DOM：圖形用自己的小型點陣化畫出來。
 */
import { GLYPHS } from './glyphs.ts'
import { PATTERN, patternPoints, VIEW } from './pattern.ts'

/** `points` 每 3 個數字是一點，原點在畫面中心、y 向上；`width`、`height` 是要放進版面的範圍。 */
export interface Cloud {
  points: Float32Array
  width: number
  height: number
}
export type CloudSource = (count: number) => Cloud

type Random = () => number
type Vec = [number, number, number]
type Part = (random: Random) => Vec
type XY = [number, number]

const TAU = Math.PI * 2

function seeded(seed = 7): Random {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

/* ── 點陣化 ───────────────────────────────────────────── */

class Mask {
  data: Uint8Array
  readonly w: number
  readonly h: number
  constructor(w: number, h: number) {
    this.w = w
    this.h = h
    this.data = new Uint8Array(w * h)
  }

  has(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[y * this.w + x] === 1
  }

  disc(cx: number, cy: number, r: number) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, cy + r); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.data[y * this.w + x] = 1
  }

  stroke(points: XY[], width: number) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]
      const [bx, by] = points[i]
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)))
      for (let s = 0; s <= steps; s++)
        this.disc(ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps, Math.max(0.8, width / 2))
    }
  }

  /** 多個封閉輪廓一起填，用 nonzero 規則（字型輪廓需要）。 */
  fill(contours: XY[][]) {
    for (let y = 0; y < this.h; y++) {
      const hits: [number, number][] = []
      for (const c of contours)
        for (let i = 0; i < c.length; i++) {
          const [ax, ay] = c[i]
          const [bx, by] = c[(i + 1) % c.length]
          if (ay <= y + 0.5 !== by <= y + 0.5)
            hits.push([ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax), by > ay ? 1 : -1])
        }
      hits.sort((a, b) => a[0] - b[0])
      let winding = 0
      for (let i = 0; i < hits.length - 1; i++) {
        winding += hits[i][1]
        if (!winding) continue
        for (let x = Math.ceil(hits[i][0] - 0.5); x + 0.5 < hits[i + 1][0]; x++)
          if (x >= 0 && x < this.w) this.data[y * this.w + x] = 1
      }
    }
  }
}

const quad = (a: XY, b: XY, c: XY, n = 16): XY[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const u = 1 - t
    return [
      u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
      u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
    ]
  })

const cubic = (a: XY, b: XY, c: XY, d: XY, n = 24): XY[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const u = 1 - t
    const f = (k: 0 | 1) =>
      u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
    return [f(0), f(1)]
  })

function roundRect(x: number, y: number, w: number, h: number, r: number): XY[] {
  const corner = (cx: number, cy: number, from: number): XY[] =>
    Array.from({ length: 9 }, (_, i) => {
      const a = from + (i / 8) * (Math.PI / 2)
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
    })
  const out = [
    ...corner(x + w - r, y + r, -Math.PI / 2),
    ...corner(x + w - r, y + h - r, 0),
    ...corner(x + r, y + h - r, Math.PI / 2),
    ...corner(x + r, y + r, Math.PI),
  ]
  return [...out, out[0]]
}

/** 只支援字型外框會用到的 M、L、Q、Z（絕對座標）。 */
function glyphContours(path: string, map: (x: number, y: number) => XY): XY[][] {
  const contours: XY[][] = []
  for (const [, command, args] of path.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = args.split(/[\s,]+/).filter(Boolean).map(Number)
    const contour = contours[contours.length - 1]
    if (command === 'M') contours.push([map(n[0], n[1])])
    else if (command === 'L') contour.push(map(n[0], n[1]))
    else if (command === 'Q')
      contour.push(...quad(contour[contour.length - 1], map(n[0], n[1]), map(n[2], n[3]), 8))
  }
  return contours
}

/** 把畫好的圖撒成立體的點：六成在輪廓（分布在厚度上），其餘在正反兩面。 */
function ink(
  w: number,
  h: number,
  draw: (mask: Mask) => void,
  scale: number,
  depth: number,
): Part {
  const mask = new Mask(w, h)
  draw(mask)
  const all: number[] = []
  const edge: number[] = []
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask.has(x, y)) continue
      all.push(x, y)
      if (!(mask.has(x + 2, y) && mask.has(x - 2, y) && mask.has(x, y + 2) && mask.has(x, y - 2)))
        edge.push(x, y)
    }
  return (random) => {
    const onEdge = random() < 0.62 && edge.length > 0
    const source = onEdge ? edge : all
    const k = Math.floor((random() * source.length) / 2) * 2
    const z = onEdge ? (random() - 0.5) * depth : (random() < 0.5 ? -0.5 : 0.5) * depth
    return [(source[k] + random() - w / 2) * scale, (h / 2 - source[k + 1] - random()) * scale, z]
  }
}

/* ── 組合 ─────────────────────────────────────────────── */

const rotate = ([x, y, z]: Vec, angle: number, axis: 'x' | 'y' | 'z'): Vec => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  if (axis === 'x') return [x, y * c - z * s, y * s + z * c]
  if (axis === 'y') return [x * c + z * s, y, -x * s + z * c]
  return [x * c - y * s, x * s + y * c, z]
}

const jitter = (p: Vec, random: Random, amount: number): Vec => [
  p[0] + (random() - 0.5) * amount,
  p[1] + (random() - 0.5) * amount,
  p[2] + (random() - 0.5) * amount,
]

/** 依權重把點分給各個部分，再置中、算出範圍。 */
function cloud(parts: [number, Part][], margin = 1.1): CloudSource {
  return (count) => {
    const random = seeded()
    const total = parts.reduce((sum, [weight]) => sum + weight, 0)
    const points = new Float32Array(count * 3)
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (let i = 0; i < count; i++) {
      let r = random() * total
      let k = 0
      while (k < parts.length - 1 && r > parts[k][0]) r -= parts[k++][0]
      const [x, y, z] = parts[k][1](random)
      points.set([x, y, z], i * 3)
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    for (let i = 0; i < count; i++) {
      points[i * 3] -= (minX + maxX) / 2
      points[i * 3 + 1] -= (minY + maxY) / 2
    }
    return { points, width: (maxX - minX) * margin, height: (maxY - minY) * margin }
  }
}

/* ── 各個形狀 ─────────────────────────────────────────── */

/** 「HAO」字樣的寬高比。 */
export const HAO_ASPECT = 2.96

const insideHao = (u: number, v: number) => {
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

const hao = () => {
  const w = 600
  const h = Math.round(w / HAO_ASPECT)
  const letters = ink(
    w,
    h,
    (mask) => {
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (insideHao((x + 0.5) / w, (y + 0.5) / h)) mask.data[y * w + x] = 1
    },
    12 / w,
    1.24,
  )
  return cloud([[1, letters]], 1.01)
}

/** 服裝版型：上衣、格線、袖子版片和四個控制點。 */
const garment = () => {
  const outline = (m: number): XY[] => {
    const p = (x: number, y: number): XY => [200 + m * x, 20 + y]
    return [
      ...quad(p(0, 46), p(34, 46), p(50, 14)),
      p(122, 38),
      ...cubic(p(122, 38), p(90, 90), p(96, 128), p(126, 140)),
      ...quad(p(126, 140), p(100, 220), p(118, 330)),
      ...quad(p(118, 330), p(60, 344), p(0, 344)),
    ]
  }
  const body = ink(400, 390, (m) => [1, -1].forEach((s) => m.stroke(outline(s), 5)), 0.0088, 0.05)
  const grid = ink(
    400,
    390,
    (m) => {
      for (let i = 0; i < 14; i++) m.stroke([[104, 70 + i * 21], [296, 70 + i * 21]], 1.5)
    },
    0.0088,
    0,
  )
  const sleeve = ink(
    300,
    320,
    (m) =>
      m.stroke(
        [
          ...cubic([30, 150], [80, 150], [90, 30], [150, 30]),
          ...cubic([150, 30], [210, 30], [220, 150], [270, 150]),
          [236, 290],
          [64, 290],
          [30, 150],
        ],
        5,
      ),
    0.007,
    0.04,
  )
  const knots: XY[] = [[0.44, 1.48], [1.07, 1.27], [1.1, 0.38], [1.04, -1.3]]
  return cloud([
    [6, body],
    [1.6, (r) => [...(grid(r).slice(0, 2) as XY), 0.02]],
    [
      2.6,
      (r) => {
        const p = rotate(sleeve(r), -0.35, 'y')
        return [p[0] * 0.62 + 1.62, p[1] * 0.62 - 0.75, p[2] - 0.9]
      },
    ],
    [
      1,
      (r) => {
        const c = knots[Math.floor(r() * 4)]
        const a = TAU * r()
        const d = 0.075 * Math.sqrt(r())
        return [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a), 0.08]
      },
    ],
  ])
}

/** 虛擬辦公室：傾斜的平面圖、幾個人，和說話範圍的圓圈。 */
const office = () => {
  const people: XY[] = [[-1.5, -0.5], [-0.85, 0.35], [1.3, -0.75], [1.55, 0.55], [0, -0.1]]
  const floor = (x: number, z: number) => rotate([x, -0.55, z], 0.5, 'x')
  const person =
    (c: XY): Part =>
    (r) => {
      let p: Vec
      if (r() < 0.5) {
        const u = 2 * r() - 1
        const a = TAU * r()
        const s = Math.sqrt(1 - u * u)
        p = [0.24 * s * Math.cos(a), 0.24 * u + 0.78, 0.24 * s * Math.sin(a)]
      } else {
        const u = r()
        const a = TAU * r()
        const d = 0.33 * Math.sqrt(1 - u * u * 0.9)
        p = [d * Math.cos(a), u * 0.5, d * Math.sin(a)]
      }
      return rotate([c[0] * 1.15 + p[0], -0.55 + p[1], c[1] * 1.3 + p[2]], 0.5, 'x')
    }
  const ring =
    (c: XY, radius: number): Part =>
    (r) => {
      const a = TAU * r()
      return jitter(floor(c[0] * 1.15 + radius * Math.cos(a), c[1] * 1.3 + radius * Math.sin(a)), r, 0.02)
    }
  const walls: Part = (r) => {
    const t = r() * 4
    const u = r() * 2 - 1
    if (t < 1) return floor(u * 2.5, -1.6)
    if (t < 2) return floor(u * 2.5, 1.6)
    if (t < 3) return floor(-2.5, u * 1.6)
    if (t < 3.5) return floor(2.5, u * 1.6)
    return floor(0.45, -1.6 + r() * 1.5)
  }
  return cloud([
    ...people.map((c): [number, Part] => [1.5, person(c)]),
    [0.8, ring(people[4], 0.7)],
    [0.8, ring(people[4], 1.05)],
    [0.6, ring(people[0], 0.5)],
    [0.6, ring(people[1], 0.5)],
    [1.4, walls],
  ])
}

/** 三張兵牌：步、騎、弓。 */
const cards = () => {
  const card = (glyph: keyof typeof GLYPHS, angle: number, dx: number, z: number): Part => {
    const face = ink(
      220,
      310,
      (m) => {
        m.stroke(roundRect(10, 10, 200, 290, 18), 6)
        // 字框 1000 單位對應 128 像素，基線讓字落在牌面中央。
        m.fill(glyphContours(GLYPHS[glyph], (x, y) => [46 + x * 0.128, 207 - y * 0.128]))
      },
      0.0082,
      0.05,
    )
    return (r) => {
      const p = face(r)
      const t = rotate([p[0], p[1] + 1.2, p[2]], angle, 'z')
      return [t[0] + dx, t[1] - 1.2, t[2] + z]
    }
  }
  return cloud([
    [1, card('步', 0.34, -0.95, -0.25)],
    [1.1, card('騎', 0, 0, 0)],
    [1, card('弓', -0.34, 0.95, 0.25)],
  ])
}

const ringAt =
  (radius: number, y: number, spread: number): Part =>
  (r) => {
    const a = TAU * r()
    return jitter([radius * Math.cos(a), y, radius * Math.sin(a)], r, spread)
  }
const bowlSide: Part = (r) => {
  const u = r()
  const a = TAU * r()
  const d = 1.35 * Math.sqrt(1 - (1 - u) ** 2 * 0.94)
  return [d * Math.cos(a), -1.15 + u * 1.05, d * Math.sin(a)]
}
const mound =
  (radius: number, height: number, x = 0, y = -0.05, z = 0): Part =>
  (r) => {
    const u = r()
    const a = TAU * r()
    const d = radius * Math.sqrt(1 - u * u)
    return [x + d * Math.cos(a), y + u * height, z + d * Math.sin(a)]
  }
const steam =
  (x0: number): Part =>
  (r) => {
    const t = r()
    return jitter(
      [x0 + 0.13 * Math.sin(t * 7 + x0 * 3), 0.62 + t * 1.1, 0.1 * Math.cos(t * 6)],
      r,
      0.03 + 0.07 * t,
    )
  }
const cube =
  (x: number, y: number, z: number, size: number, turn: number): Part =>
  (r) => {
    const p = [r() - 0.5, r() - 0.5, r() - 0.5]
    p[Math.floor(r() * 3)] = r() < 0.5 ? -0.5 : 0.5
    const q = rotate([p[0] * size, p[1] * size, p[2] * size], turn, 'y')
    return [q[0] + x, q[1] + y, q[2] + z]
  }
const tilted = (parts: [number, Part][], angle: number) =>
  parts.map(([w, part]): [number, Part] => [w, (r) => rotate(part(r), angle, 'x')])

const bowl: [number, Part][] = [
  [4, bowlSide],
  [1.4, ringAt(1.36, -0.08, 0.05)],
  [0.5, ringAt(0.5, -1.22, 0.14)],
]
const plate: [number, Part][] = [
  [1.6, ringAt(1.75, -0.25, 0.05)],
  [1, ringAt(1.3, -0.35, 0.05)],
  [0.8, mound(1.7, 0.04, 0, -0.34)],
]
const threeSteams: [number, Part][] = [
  [0.5, steam(-0.45)],
  [0.6, steam(0)],
  [0.5, steam(0.45)],
]

/** 一碗熱飯。 */
const riceBowl = () => cloud(tilted([...bowl, [2.6, mound(1.2, 0.5)], ...threeSteams], 0.32))

/** homary 頁面的四種菜：盤炒、湯、炒飯、豆腐。 */
const dishStirfry = () =>
  cloud(
    tilted(
      [
        ...plate,
        [1.6, mound(0.55, 0.55, -0.5, -0.3, 0.1)],
        [1.6, mound(0.6, 0.6, 0.35, -0.3, -0.25)],
        [1.2, mound(0.45, 0.4, 0.35, -0.3, 0.55)],
        [0.8, mound(0.35, 0.55, 0.9, -0.3, 0.15)],
        ...threeSteams,
      ],
      0.45,
    ),
  )
const dishSoup = () =>
  cloud(
    tilted(
      [
        ...bowl,
        [1.4, ringAt(0.95, -0.2, 0.5)],
        [0.7, cube(-0.45, -0.1, 0.2, 0.45, 0.5)],
        [0.7, cube(0.5, -0.1, -0.2, 0.4, 1.1)],
        [0.6, cube(0.1, -0.1, 0.65, 0.35, 0.2)],
        ...threeSteams,
      ],
      0.42,
    ),
  )
const dishFriedRice = () =>
  cloud(
    tilted(
      [
        ...plate,
        [5, mound(1.05, 0.95, 0, -0.3)],
        [0.5, cube(-0.5, 0.35, 0.55, 0.2, 0.7)],
        [0.5, cube(0.4, 0.45, 0.4, 0.2, 0.2)],
        [0.5, cube(0.05, 0.7, 0.1, 0.18, 1.2)],
        ...threeSteams,
      ],
      0.45,
    ),
  )
const dishTofu = () =>
  cloud(
    tilted(
      [
        ...plate,
        [1.3, cube(-0.65, 0, 0.15, 0.6, 0.4)],
        [1.3, cube(0.1, 0, -0.35, 0.6, 1.0)],
        [1.3, cube(0.7, 0, 0.25, 0.6, 0.1)],
        [1.1, cube(0, 0, 0.6, 0.55, 0.8)],
        ...threeSteams,
      ],
      0.45,
    ),
  )

/** 直播：手機畫面和往上飄的愛心。 */
const live = () => {
  const phone = ink(
    210,
    380,
    (m) => {
      m.stroke(roundRect(10, 10, 190, 360, 30), 7)
      m.fill([[[82, 140], [152, 185], [82, 230]]])
      m.fill([roundRect(30, 290, 110, 12, 6)])
      m.fill([roundRect(30, 315, 76, 12, 6)])
      m.fill([roundRect(30, 34, 54, 24, 8)])
    },
    0.0086,
    0.16,
  )
  const heart =
    (cx: number, cy: number, s: number, z: number): Part =>
    (r) => {
      const t = TAU * r()
      const k = Math.sqrt(0.55 + 0.45 * r())
      return [
        cx + (s * k * 16 * Math.sin(t) ** 3) / 16,
        cy +
          (s * k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16,
        z + (r() - 0.5) * 0.08,
      ]
    }
  return cloud([
    [7, phone],
    [1, heart(1.35, -0.7, 0.24, 0.2)],
    [0.9, heart(1.7, 0.05, 0.19, -0.1)],
    [0.8, heart(1.3, 0.75, 0.16, 0.3)],
    [0.6, heart(1.75, 1.3, 0.12, 0)],
  ])
}

/** 考卷和打勾。 */
const quiz = () => {
  const sheet = ink(
    280,
    360,
    (m) => {
      m.stroke(roundRect(8, 8, 264, 344, 14), 6)
      for (let i = 0; i < 4; i++) {
        const y = 66 + i * 74
        m.stroke(
          Array.from({ length: 33 }, (_, k): XY => [52 + 14 * Math.cos((k / 32) * TAU), y + 14 * Math.sin((k / 32) * TAU)]),
          5,
        )
        if (i < 3) m.disc(52, y, 14)
        m.fill([roundRect(86, y - 6, [150, 120, 160, 96][i], 11, 5)])
      }
    },
    0.0084,
    0.05,
  )
  const check = ink(214, 176, (m) => m.stroke([[24, 96], [80, 150], [190, 24]], 26), 0.0082, 0.2)
  return cloud([
    [5, (r) => rotate(sheet(r), 0.12, 'z')],
    [
      2,
      (r) => {
        const p = check(r)
        return [p[0] + 1.1, p[1] - 0.85, p[2] + 0.5]
      },
    ],
  ])
}

/** 詳細頁可拖曳的版型，範圍固定，才能和 SVG 控制點對齊。 */
export const patternCloud =
  (points = PATTERN): CloudSource =>
  (count) => ({
    points: patternPoints(points, count),
    width: VIEW.width,
    height: VIEW.height,
  })

const builders = {
  hao,
  'pattern-go': garment,
  swise: office,
  jundoupai: cards,
  homary: riceBowl,
  kaumaru: live,
  liangshishu: quiz,
  'dish-stirfry': dishStirfry,
  'dish-soup': dishSoup,
  'dish-fried-rice': dishFriedRice,
  'dish-tofu': dishTofu,
}
export type ShapeName = keyof typeof builders
export const SHAPE_NAMES = Object.keys(builders) as ShapeName[]

const cache = new Map<ShapeName, CloudSource>()
/** 形狀第一次用到才點陣化。 */
export function shape(name: ShapeName): CloudSource {
  let source = cache.get(name)
  if (!source) cache.set(name, (source = builders[name]()))
  return source
}
