/**
 * 由 src/lib/shapes.ts 產生粒子靜態圖（public/images/art/）。
 * 沒有 JavaScript、沒有 WebGL 或要求減少動態時顯示。
 * 圖檔只帶透明度，顏色由 CSS 漸層套上，深淺色共用一份。
 * 形狀有改才需要重跑：node scripts/particle-art.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { shape, SHAPE_NAMES } from '../src/lib/shapes.ts'

const outDir = path.resolve(import.meta.dirname, '../public/images/art')

function svg(name) {
  const { points, width, height } = shape(name)(name === 'hao' ? 7000 : name === 'jundoupai' ? 6500 : 3600)
  const scale = 600 / Math.max(width, height)
  const W = Math.round(width * scale)
  const H = Math.round(height * scale)
  // 稍微側轉，靜態圖也看得出厚度。
  const c = Math.cos(-0.16)
  const s = Math.sin(-0.16)
  const layers = ['', '', '']
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i] * c + points[i + 2] * s
    const z = -points[i] * s + points[i + 2] * c
    // 用轉動前的深度分層，側轉後左右兩邊才不會一邊深一邊淡。
    const layer = points[i + 2] < -0.05 ? 0 : points[i + 2] > 0.25 ? 2 : 1
    layers[layer] += `M${(W / 2 + x * scale).toFixed(1)} ${(H / 2 - points[i + 1] * scale).toFixed(1)}h.1`
  }
  // 有字的圖用小一點的點，筆畫才不會糊在一起。
  const size = name === 'hao' ? 1.6 : name === 'jundoupai' ? 2.4 : 3.6
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    layers
      .map(
        (d, k) =>
          `<path d="${d}" stroke="#000" stroke-opacity="${[0.45, 0.8, 1][k]}" stroke-width="${(size * [0.85, 1, 1.35][k]).toFixed(2)}" stroke-linecap="round" fill="none"/>`,
      )
      .join('') +
    '</svg>'
  )
}

await mkdir(outDir, { recursive: true })
for (const name of SHAPE_NAMES) await writeFile(path.join(outDir, `${name}.svg`), svg(name))
console.log('粒子靜態圖已產生')
