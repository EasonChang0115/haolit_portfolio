/**
 * 把 Noto Sans TC 裁成只含網站實際用到的字，輸出到 src/fonts/generated/。
 *
 * - core：介面、頁面文案、文章的標題摘要標籤。每一頁都會下載，所以要小。
 * - more：只出現在文章內文的字。瀏覽器只有在畫面上用到這些字時才下載。
 *
 * 兩份都是 100–900 的可變字重，一個檔案就包住細體到黑體，不必一個字重一個檔。
 * 來源是 google/fonts 固定版本的完整可變字型，第一次執行時下載到
 * node_modules/.cache，之後重複使用；內容用 SHA-256 核對。
 *
 * dev 和 build 前會自動執行；內容沒變就直接沿用上次的結果。
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import subsetFont from 'subset-font'

const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'src/fonts/generated')
const SOURCE = {
  url: 'https://raw.githubusercontent.com/google/fonts/3be1884c48c3e45b52ecc725676a08f87776373e/ofl/notosanstc/NotoSansTC%5Bwght%5D.ttf',
  sha256: '864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f',
}
const cache = path.join(root, 'node_modules/.cache/haolit-fonts/NotoSansTC-wght.ttf')

const sha256 = (data) => createHash('sha256').update(data).digest('hex')

async function sourceFont() {
  if (existsSync(cache)) {
    const cached = await readFile(cache)
    if (sha256(cached) === SOURCE.sha256) return cached
  }
  const response = await fetch(SOURCE.url)
  if (!response.ok) throw new Error(`字型下載失敗（HTTP ${response.status}）：${SOURCE.url}`)
  const data = Buffer.from(await response.arrayBuffer())
  if (sha256(data) !== SOURCE.sha256) throw new Error('下載的字型和預期的 SHA-256 不一致')
  await mkdir(path.dirname(cache), { recursive: true })
  await writeFile(cache, data)
  return data
}

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('')
// 基本拉丁字母與常用中文標點，即使目前沒出現也先放進 core。
const ALWAYS =
  range(0x20, 0x7e) + '　、。，．：；？！…—－～·‧「」『』（）［］【】《》〈〉“”‘’％＋×÷←→↑↓©'

async function readTree(dir, pattern) {
  const entries = await readdir(path.join(root, dir), { recursive: true })
  const files = entries.filter((file) => pattern.test(file) && !file.startsWith('fonts/')).sort()
  return Promise.all(files.map((file) => readFile(path.join(root, dir, file), 'utf8')))
}

const source = await readTree('src', /\.(ts|tsx)$/)
const articles = await readTree('content', /\.md$/)
const frontmatter = articles.map((text) => /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '')

// 只留下這個字型真的可能有的字（排除控制字元與換行）。
const unique = (text) => new Set([...text].filter((char) => char >= ' '))
const core = unique([ALWAYS, ...source, ...frontmatter].join(''))
const more = [...unique(articles.join(''))].filter((char) => !core.has(char))

const subsets = { core: [...core].sort().join(''), more: more.sort().join('') }
const hash = sha256(JSON.stringify([SOURCE.sha256, subsets]))
const stamp = path.join(outDir, 'stamp')
const files = Object.keys(subsets).map((name) => `noto-${name}.woff2`)

if (
  existsSync(stamp) &&
  (await readFile(stamp, 'utf8')) === hash &&
  files.every((file) => existsSync(path.join(outDir, file)))
) {
  process.exit(0)
}

const ttf = await sourceFont()
await mkdir(outDir, { recursive: true })
const sizes = []
for (const [name, text] of Object.entries(subsets)) {
  const woff2 = await subsetFont(ttf, text || ' ', { targetFormat: 'woff2' })
  await writeFile(path.join(outDir, `noto-${name}.woff2`), woff2)
  sizes.push(`${name} ${Math.round(woff2.length / 1024)}KB`)
}
await writeFile(stamp, hash)
console.log(`字型子集：core ${core.size} 字、more ${more.length} 字｜${sizes.join('、')}`)
