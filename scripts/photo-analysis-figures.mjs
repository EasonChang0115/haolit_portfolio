/** 原創 SVG 教學圖。重建：node scripts/photo-analysis-figures.mjs */
import { mkdir, writeFile } from 'node:fs/promises'
import { fixtures, resizeGray } from '../public/examples/photo-analysis.mjs'

const dir = new URL('../public/images/posts/photo-similarity-and-blur/', import.meta.url)
const ink = '#f3f5f8', soft = '#bcc9d9', line = '#64748b', accent = '#80d1dd', warm = '#ffd7aa'
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const text = (x, y, s, size = 26, color = ink, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
const rect = (x, y, w, h, fill = '#1e293b', stroke = line, radius = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const path = (d, color = accent, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`
const arrow = (x, y, xx, yy) => `<path d="M${x} ${y}L${xx} ${yy}" fill="none" stroke="${accent}" stroke-width="3" marker-end="url(#arrow)"/>`
const title = (s, w = 760) => text(w / 2, 48, s, 30)
const note = (s, y = 450, w = 760) => text(w / 2, y, s, 23, soft)
const svg = (body, w = 760, h = 480) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8" fill="${accent}"/></marker></defs><rect width="100%" height="100%" rx="14" fill="#111827"/><g font-family="-apple-system,BlinkMacSystemFont,'Noto Sans TC',sans-serif">${body}</g></svg>`
const grid = (values, cols, x, y, cell, bits = false) => values.map((v, i) => {
  const cx = x + i % cols * cell, cy = y + Math.floor(i / cols) * cell
  const fill = bits ? (v ? '#80d1dd' : '#283547') : `rgb(${v},${v},${v})`
  return rect(cx, cy, cell - 3, cell - 3, fill, '#66778e', 3) + (bits ? text(cx + (cell - 3) / 2, cy + cell * 0.68, v, cell * 0.55, v ? '#111827' : ink) : '')
}).join('')
const mountain = (x, y, w, h, color = false) => rect(x, y, w, h, color ? '#254566' : '#738295') + `<circle cx="${x + w * 0.74}" cy="${y + h * 0.25}" r="${w * 0.09}" fill="${color ? warm : '#ddd'}"/>` + `<path d="M${x} ${y + h}L${x + w * 0.4} ${y + h * 0.36}L${x + w * 0.68} ${y + h * 0.74}L${x + w * 0.82} ${y + h * 0.55}L${x + w} ${y + h}Z" fill="${color ? '#73b9ac' : '#283547'}"/>`
const save = (name, body, w, h) => writeFile(new URL(name, dir), svg(body, w, h))
await mkdir(dir, { recursive: true })

await save('01-pixels.svg', title('逐像素比較：位置、亮度都會影響分數') +
  text(160, 115, '原圖') + grid([0, 0, 200, 200, 0, 0], 6, 48, 145, 37) +
  text(160, 255, '整體變亮') + grid([20, 20, 220, 220, 20, 20], 6, 48, 280, 37) +
  text(560, 115, '向右移一格') + grid([0, 0, 0, 200, 200, 0], 6, 448, 145, 37) +
  text(560, 300, 'MAE = 66.67', 30, warm) + text(160, 365, 'MAE = 20', 30, accent) +
  note('同一個亮塊，只移動一格，誤差就變大。'))

await save('02-grayscale.svg', title('先留下構圖，減少要處理的資料') +
  mountain(35, 105, 200, 200, true) + arrow(250, 200, 290, 200) +
  mountain(310, 105, 180, 200) + arrow(505, 200, 545, 200) +
  grid(Array.from({ length: 64 }, (_, i) => Math.floor(i / 8) > 6 - Math.abs(i % 8 - 3) ? 45 : 150), 8, 565, 130, 21) +
  text(135, 357, '彩色圖片') + text(400, 357, '亮度／灰階') + text(650, 357, '小尺寸') +
  note('灰階與縮圖方式固定，後面的雜湊才有相同比較基準。'))

const values = Array.from({ length: 16 }, (_, i) => (i + 1) * 10)
await save('03-ahash.svg', title('aHash：每一格，跟平均亮度比較') +
  grid(values, 4, 65, 100, 55) + arrow(305, 205, 390, 205) + grid(values.map((v) => Number(v > 85)), 4, 440, 100, 55, true) +
  text(175, 365, '平均亮度 = 85', 27, warm) + text(550, 365, '大於 85 → 1', 27, accent) +
  note('教學用 4×4；常見 8×8 會得到 64 個位元。'))

await save('04-dhash.svg', title('dHash：比較相鄰兩格的亮度') +
  [10, 20, 15, 30, 25].map((v, i) => rect(45 + i * 142, 110, 103, 80) + text(96 + i * 142, 162, v, 32)).join('') +
  [0, 1, 0, 1].map((v, i) => arrow(145 + i * 142, 150, 178 + i * 142, 150) + text(168 + i * 142, 270, v, 38, v ? warm : accent)).join('') +
  text(380, 355, '左邊 > 右邊 → 1，否則 → 0', 28) + note('9×8 像素，每列比較 8 次，共 64-bit。'))

await save('05-phash.svg', title('pHash：用低頻保留大致輪廓') +
  rect(40, 100, 250, 95) + text(165, 145, '32×32 灰階', 30) + text(165, 179, '區域平均縮圖', 23, soft) +
  arrow(310, 147, 430, 147) + text(370, 120, 'DCT', 25, accent) +
  Array.from({ length: 64 }, (_, i) => rect(465 + i % 8 * 24, 83 + Math.floor(i / 8) * 24, 22, 22, i < 16 && i % 8 < 3 ? '#4a7d86' : '#1e293b', line, 2)).join('') +
  text(562, 315, '取左上 8×8', 28) + arrow(465, 335, 300, 335) +
  rect(40, 280, 250, 105) + text(165, 325, '63 格算中位數', 26) + text(165, 365, 'DC 不參與中位數', 23, soft) +
  note('64 格各自比較中位數 → 64-bit（輸出仍包含 DC）。'))

const a = '10110010', b = '10010011'
await save('06-hamming.svg', title('漢明距離：不同的位元有幾個？') +
  text(55, 135, 'A', 28) + text(55, 230, 'B', 28) +
  [...a].map((v, i) => rect(110 + i * 72, 90, 62, 65, '#1e293b', v !== b[i] ? warm : line) + text(141 + i * 72, 135, v, 36)).join('') +
  [...b].map((v, i) => rect(110 + i * 72, 185, 62, 65, '#1e293b', v !== a[i] ? warm : line) + text(141 + i * 72, 230, v, 36)).join('') +
  text(380, 330, 'XOR：00100001', 32, accent) + text(380, 385, '兩個 1 → 距離 = 2', 30, warm) + note('字元相同，不代表你比較的是位元；十六進位要先正確解讀。'))

await save('07-threshold.svg', title('門檻會影響誤收與漏收') +
  path('M70 350H690M70 350V100', line) +
  path('M80 345C120 340 140 120 210 120S300 330 420 345', accent, 5) +
  path('M250 345C330 340 380 150 470 150S590 340 680 345', warm, 5) +
  path('M310 95V355', '#f3f5f8', 3) + text(310, 85, '門檻', 26) +
  text(180, 235, '同來源', 25, accent) + text(520, 250, '不同來源', 25, warm) +
  text(380, 405, '距離小 ← 漢明距離 → 距離大', 26) + note('概念分布，非專案實測；兩類可能重疊。'))

await save('08-groups.svg', title('相鄰很像，兩端不一定像') +
  arrow(170, 150, 335, 150) + arrow(430, 150, 595, 150) +
  ['A', 'B', 'C'].map((v, i) => rect(100 + i * 250, 105, 80, 90) + text(140 + i * 250, 163, v, 36)).join('') +
  text(255, 125, '4', 28, accent) + text(505, 125, '5', 28, accent) +
  path('M140 205Q390 305 640 205', warm) + text(390, 275, 'A–C = 12，未通過', 26, warm) +
  text(380, 355, '連通分群：{ A, B, C }', 27) + text(380, 402, '完整連結檢查：{ A, B }、{ C }', 27, accent) +
  note('示意條件：距離 < 10；完整連結結果也受加入順序影響。'))

const kernel = [0, -1, 0, -1, 4, -1, 0, -1, 0]
await save('09-laplacian.svg', title('Laplacian：中心與鄰居的差異') +
  kernel.map((v, i) => rect(70 + i % 3 * 67, 95 + Math.floor(i / 3) * 67, 62, 62, i === 4 ? '#4a7d86' : '#1e293b') + text(101 + i % 3 * 67, 138 + Math.floor(i / 3) * 67, v, 30)).join('') +
  arrow(300, 195, 400, 195) +
  rect(430, 100, 260, 200) + text(560, 150, '中心 = 100', 28) + text(560, 198, '上下左右 = 10', 26) + text(560, 255, 'L = 360', 32, warm) +
  text(380, 370, '4×100 − 10 − 10 − 10 − 10', 29) + note('整片亮度相同時 L = 0；變化很強的位置會有較大的絕對值。'))

const rows = fixtures()
const imageSvg = (image, x, y, size) => {
  const small = resizeGray(image, 64, 64)
  return `<g shape-rendering="crispEdges">${Array.from(small.gray, (v, i) => `<rect x="${x + i % 64 * size / 64}" y="${y + Math.floor(i / 64) * size / 64}" width="${size / 64 + 0.1}" height="${size / 64 + 0.1}" fill="rgb(${Math.round(v)},${Math.round(v)},${Math.round(v)})"/>`).join('')}</g>`
}
const profile = (image, x, y, color) => {
  const values = Array.from({ length: 128 }, (_, i) => image.gray[170 * 256 + i * 2])
  return path(values.map((v, i) => `${i ? 'L' : 'M'}${x + i * 2.3} ${y - v * 0.4}`).join(''), color, 3)
}
await save('10-blur-experiment.svg', title('相同輪廓，清晰度可以差很多') +
  imageSvg(rows[0].image, 55, 95, 260) + imageSvg(rows[1].image, 445, 95, 260) +
  text(185, 400, '原圖：685.22', 28, accent) + text(575, 400, '模糊一輪：3.86', 28, warm) +
  profile(rows[0].image, 40, 570, accent) + profile(rows[1].image, 425, 570, warm) +
  text(185, 615, '亮度突然改變', 26, accent) + text(575, 615, '亮度逐漸改變', 26, warm) +
  note('上：縮圖顯示；分數以 256×256 浮點灰階計算。', 668) + note('下：取原分析圖第 170 列的亮度剖面；兩圖 pHash 距離 = 0。', 705), 760, 740)

const box = (x, y, w, label, detail) => rect(x, y, w, 120) + text(x + w / 2, y + 48, label, 34) + text(x + w / 2, y + 93, detail, 27, soft)
await save('11-pipeline.svg', title('糰糰整理：裝置內分析流程', 1200) +
  box(325, 95, 550, '本機相片 → PhotoKit 縮圖', 'iOS 512 等級；禁止下載 iCloud 原始檔') +
  arrow(450, 220, 290, 275) + arrow(750, 220, 910, 275) +
  box(50, 290, 500, '256 長邊 → 灰階', 'pHash ／ 模糊分數 ／ 曝光') +
  box(650, 290, 500, 'Apple Vision', 'revision 2 feature print') +
  arrow(300, 420, 300, 470) + arrow(900, 420, 900, 470) +
  box(50, 490, 500, 'pHash 候選', '漢明距離 < 10；長寬比檢查') +
  box(650, 490, 500, '原生確認與分群', 'Vision ≤ 0.4；組內每一對要通過') +
  arrow(560, 550, 630, 550) + note('結果存在 SQLite → 使用者檢視、挑選 → 確認刪除', 710, 1200), 1200, 760)

console.log(`已產生 11 張原創 SVG：${dir.pathname}`)
