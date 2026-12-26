/**
 * Amplify 的 Next.js 打包工具（1.1.1）會把擋內部檔案的規則合併成接近 4000 字元的樣式，
 * 但 Amplify 部署時不接受這麼長的規則。這裡把過長的規則拆成數條，效果不變。
 * 只在 Amplify 建置時執行（見 amplify.jsonc）；打包工具修好後可以刪掉。
 */
import { readFile, writeFile } from 'node:fs/promises'

const MAX = 1500
const file = new URL('../.amplify/deployment-manifest.json', import.meta.url)
const manifest = JSON.parse(await readFile(file, 'utf8'))
let split = 0

manifest.routes = manifest.routes.flatMap((route) => {
  const inner = /^\^\/\(\?:([^()]*)\)\/\?\$$/.exec(route.source)?.[1]
  if (route.source.length <= MAX || !inner) return [route]
  split += 1
  const groups = [[]]
  let size = 0
  for (const name of inner.split('|')) {
    if (size + name.length + 1 > MAX - 20 && groups.at(-1).length) {
      groups.push([])
      size = 0
    }
    groups.at(-1).push(name)
    size += name.length + 1
  }
  return groups.map((names) => ({ ...route, source: `^/(?:${names.join('|')})/?$` }))
})

const tooLong = manifest.routes.filter((route) => route.source.length > MAX)
if (tooLong.length) throw new Error(`還有 ${tooLong.length} 條規則超過 ${MAX} 字元`)
await writeFile(file, JSON.stringify(manifest))
console.log(`拆開 ${split} 條過長的規則，共 ${manifest.routes.length} 條`)
