/**
 * 把 Noto Sans TC 裁成只含網站實際用到的字，輸出到 src/fonts/generated/。
 *
 * - core：介面、頁面文案、文章的標題摘要標籤。每一頁都會下載，所以要小。
 * - more：只出現在文章內文的字。瀏覽器只有在畫面上用到這些字時才下載。
 *
 * dev 和 build 前會自動執行；內容沒變就直接沿用上次的結果。
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import subsetFont from 'subset-font'

const require = createRequire(import.meta.url)
const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'src/fonts/generated')
const WEIGHTS = { 400: '400Regular', 500: '500Medium', 700: '700Bold' }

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
const hash = createHash('sha256').update(JSON.stringify(subsets)).digest('hex')
const stamp = path.join(outDir, 'stamp')
const files = Object.keys(subsets).flatMap((name) =>
  Object.keys(WEIGHTS).map((weight) => `noto-${name}-${weight}.woff2`),
)

if (
  existsSync(stamp) &&
  (await readFile(stamp, 'utf8')) === hash &&
  files.every((file) => existsSync(path.join(outDir, file)))
) {
  process.exit(0)
}

await mkdir(outDir, { recursive: true })
const sizes = []
for (const [weight, folder] of Object.entries(WEIGHTS)) {
  const ttf = await readFile(
    require.resolve(`@expo-google-fonts/noto-sans-tc/${folder}/NotoSansTC_${folder}.ttf`),
  )
  for (const [name, text] of Object.entries(subsets)) {
    const woff2 = await subsetFont(ttf, text || ' ', { targetFormat: 'woff2' })
    await writeFile(path.join(outDir, `noto-${name}-${weight}.woff2`), woff2)
    sizes.push(`${name}-${weight} ${Math.round(woff2.length / 1024)}KB`)
  }
}
await writeFile(stamp, hash)
console.log(`字型子集：core ${core.size} 字、more ${more.length} 字｜${sizes.join('、')}`)
