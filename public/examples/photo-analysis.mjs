/** 文章自己的教學實作與合成影像，無原生相依，不讀取使用者相簿。 */
import { pathToFileURL } from 'node:url'

export function scene(size = 256) {
  return { width: size, height: size, gray: Float64Array.from({ length: size * size }, (_, i) => {
    const x = i % size, y = Math.floor(i / size)
    if ((x - size * 0.73) ** 2 + (y - size * 0.23) ** 2 < (size * 0.09) ** 2) return 220
    if (y > size * 0.8 - x * 0.4 && y > x * 0.35 + size * 0.25) return 45
    if (x > size * 0.14 && x < size * 0.33 && y > size * 0.45 && y < size * 0.88) return 180
    return 115
  }) }
}

export function boxBlur(image, radius = 3) {
  const { width, height, gray } = image
  const out = new Float64Array(gray.length)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let sum = 0, count = 0
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const xx = Math.max(0, Math.min(width - 1, x + dx))
      const yy = Math.max(0, Math.min(height - 1, y + dy))
      sum += gray[yy * width + xx]; count++
    }
    out[y * width + x] = sum / count
  }
  return { width, height, gray: out }
}

export function resizeGray(image, width, height) {
  const gray = new Float64Array(width * height)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const x0 = Math.floor(x * image.width / width)
    const x1 = Math.max(x0 + 1, Math.floor((x + 1) * image.width / width))
    const y0 = Math.floor(y * image.height / height)
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * image.height / height))
    let sum = 0
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) sum += image.gray[yy * image.width + xx]
    gray[y * width + x] = sum / ((x1 - x0) * (y1 - y0))
  }
  return { width, height, gray }
}

export function pHash(image) {
  const { gray } = resizeGray(image, 32, 32)
  const coeffs = []
  for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) {
    let sum = 0
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++)
      sum += gray[y * 32 + x] * Math.cos((2 * x + 1) * u * Math.PI / 64) * Math.cos((2 * y + 1) * v * Math.PI / 64)
    coeffs.push(sum)
  }
  const median = coeffs.slice(1).sort((a, b) => a - b)[31]
  return coeffs.map((c) => c > median ? '1' : '0').join('')
}

export function hamming(a, b) {
  if (a.length !== b.length || /[^01]/.test(a + b)) throw new Error('需要等長的二進位字串')
  return [...a].reduce((sum, bit, i) => sum + Number(bit !== b[i]), 0)
}

export function tileBlurScore({ width: w, height: h, gray }) {
  const tiles = Array.from({ length: 9 }, () => [])
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x
    const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w]
    const t = Math.min(2, Math.floor(y * 3 / h)) * 3 + Math.min(2, Math.floor(x * 3 / w))
    tiles[t].push(lap)
  }
  return Math.max(0, ...tiles.map((values) => {
    if (!values.length) return 0
    const mean = values.reduce((sum, x) => sum + x, 0) / values.length
    return values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / values.length
  }))
}

export function fixtures() {
  const original = scene()
  let blurred = original
  return [0, 1, 2, 3].map((passes) => {
    if (passes) blurred = boxBlur(blurred)
    return { passes, image: blurred, score: tileBlurScore(blurred), distance: hamming(pHash(original), pHash(blurred)) }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.table(fixtures().map(({ passes, score, distance }) => ({
    passes,
    blurScore: score.toFixed(2),
    hamming: distance,
  })))
}
