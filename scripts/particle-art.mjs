/**
 * 由 src/lib/shapes.ts 產生粒子靜態圖（public/images/art/）。
 * 圖檔只帶透明度，顏色由 CSS 漸層套上，深淺色共用一份。
 * 形狀有改才需要重跑：node scripts/particle-art.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { hao, HAO_ASPECT, workShapes } from '../src/lib/shapes.ts'

const outDir = path.resolve(import.meta.dirname, '../public/images/art')

// 固定種子，重跑結果一致。
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

/** 在圖形內撒點，分三層：後層較淡並錯開，做出立體感。 */
function particles(shape, { width, height, count, spread, size, depth, pad }) {
  const layer = (points, dx, dy) => {
    let d = ''
    for (let i = 0, tries = 0; i < points && tries < points * 40; tries++) {
      const u = random()
      const v = random()
      if (!shape(u, v)) continue
      // 少數點飄得比較遠。
      const far = random() < 0.06 ? 7 : 1
      const jitter = () => (random() + random() + random() - 1.5) * spread * far
      d += `M${(u * width + dx + jitter()).toFixed(1)} ${(v * height + dy + jitter()).toFixed(1)}h.1`
      i++
    }
    return d
  }
  const stroke = (d, opacity, w) =>
    `<path d="${d}" stroke="#000" stroke-opacity="${opacity}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
  const W = width + pad * 2
  const H = height + pad * 2
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-pad} ${-pad} ${W} ${H}">` +
    stroke(layer((count * 0.35) | 0, depth, -depth * 0.6), 0.4, (size * 0.8).toFixed(2)) +
    stroke(layer((count * 0.45) | 0, 0, 0), 0.8, size) +
    stroke(layer((count * 0.2) | 0, 0, 0), 1, (size * 1.5).toFixed(2)) +
    '</svg>'
  )
}

await mkdir(outDir, { recursive: true })

for (const [slug, shape] of Object.entries(workShapes)) {
  const svg = particles(shape, {
    width: 300,
    height: 300,
    count: 2600,
    spread: 2.2,
    size: 1.7,
    depth: 7,
    pad: 0,
  })
  await writeFile(path.join(outDir, `${slug}.svg`), svg)
}

const width = 1030
await writeFile(
  path.join(outDir, 'hao.svg'),
  particles(hao, {
    width,
    height: Math.round(width / HAO_ASPECT),
    count: 7000,
    spread: 2.4,
    size: 2.1,
    depth: 12,
    pad: 0,
  }),
)
console.log('粒子靜態圖已產生')
