/** 執行文章所有 JavaScript 片段，並核對合成影像實驗表。 */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { fixtures } from '../public/examples/photo-analysis.mjs'

const markdown = await readFile(new URL('../content/articles/photo-similarity-and-blur.md', import.meta.url), 'utf8')
const snippets = [...markdown.matchAll(/```javascript\n([\s\S]*?)\n```/g)].map((m) => m[1])
const output = []
vm.runInNewContext(snippets.join('\n'), { console: { log: (value) => output.push(String(value)) } }, { timeout: 5000 })
assert.deepEqual(output, ['20', '66.67', '0000000011111111', '0000000011111111', '0101', '2', '0'])
const rows = fixtures().map(({ passes, score, distance }) => [passes, score.toFixed(2), distance])
assert.deepEqual(rows, [[0, '685.22', 0], [1, '3.86', 0], [2, '0.94', 0], [3, '0.52', 0]])
for (const [, score, distance] of rows) assert.ok(markdown.includes(`| ${score} | ${distance} |`))
const context = vm.createContext({})
vm.runInContext(snippets.join('\n').replaceAll(/console\.log\([^\n]*\);[^\n]*/g, ''), context)
for (const { image, score } of fixtures()) {
  context.image = image
  assert.ok(Math.abs(vm.runInContext('tileBlurScore(image)', context) - score) < 1e-6)
}
console.log(`通過：${snippets.length} 段 JavaScript、${output.length} 筆輸出、4 組合成影像數值與文章分區實作一致。`)
