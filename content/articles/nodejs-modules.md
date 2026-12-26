---
title: Node.js 模組原理
date: 2019-12-13
updated: 2026-12-26
topic: 後端
tags:
  - javascript
  - node
summary: Node.js 裡一個檔案就是一個模組。整理 CommonJS 的 require 和 module.exports、ES Modules 的 import 和 export，以及兩者現在怎麼混用。
keyPoints:
  - "Node.js 裡每個檔案都是一個模組，裡面宣告的變數不會自動讓別的檔案看到。"
  - "Node.js 原生支援 CommonJS 和 ES Modules 兩套模組系統，不需要 Babel 或打包工具。"
  - "package.json 寫 type: module，該資料夾下的 .js 檔就會被當成 ES Modules。"
faq:
  - q: "exports 和 module.exports 有什麼差別？"
    a: "exports 只是指向 module.exports 的另一個變數，真正被匯出的永遠是 module.exports。"
  - q: "require 可以載入 ES Modules 嗎？"
    a: "新版 Node.js 可以，前提是那個模組和它載入的模組都沒有使用頂層 await。"
legacyPath: /blogs/backEnd/2019/20191213_1.html
---

瀏覽器裡用 `<script>` 一支一支載入，傳統寫法下大家共用 `window`，變數互相看得到。Node.js 不一樣，Node.js 裡每個檔案都是一個模組，裡面宣告的變數不會自動讓別的檔案看到。要分享就明確匯出，要使用就明確載入。

Node.js 原生支援 CommonJS 和 ES Modules 兩套模組系統，不需要 Babel 或打包工具。

## CommonJS：require 和 module.exports

```javascript
// math.js
function add(a, b) {
  return a + b
}

module.exports = { add, version: '1.0' }
```

```javascript
// index.js
const { add, version } = require('./math')
console.log(add(1, 2), version) // 3 '1.0'
```

`module.exports` 可以是任何值：數字、函式、物件都行。內建模組用 `require('node:fs')` 這樣載入。

`require` 是同步的，執行到那一行才去讀檔、執行。同一個模組只會執行一次，之後拿到的是快取的同一份：

```javascript
// c.js
console.log('載入一次')
exports.n = 0
```

```javascript
const a = require('./c')
const b = require('./c') // 不會再印一次
a.n = 5
console.log(b.n, a === b) // 5 true
```

### exports 的陷阱

`exports` 只是指向 `module.exports` 的另一個變數，真正被匯出的永遠是 `module.exports`。所以兩個混著寫，前面掛在 `exports` 上的東西會消失：

```javascript
// a.js
exports.name = 'eason'
module.exports = { age: 12 } // 換了一個物件，name 不見了
```

`require('./a.js')` 只拿得到 `{ age: 12 }`。挑一種寫就好。

## ES Modules：import 和 export

`package.json` 寫 `"type": "module"`，該資料夾下的 .js 檔就會被當成 ES Modules。或是直接用 `.mjs` 副檔名。

```javascript
// math.js
export function add(a, b) {
  return a + b
}
export const version = '1.0'
export default function hello() {
  return 'hello'
}
```

```javascript
// index.js
import hello, { add, version as v } from './math.js'
import * as math from './math.js'

console.log(add(1, 2), v, hello()) // 3 1.0 hello
console.log(Object.keys(math)) // [ 'add', 'default', 'version' ]

if (add(1, 1) === 2) {
  const lazy = await import('./math.js')
  console.log(lazy.version) // 1.0
}
```

幾個和 CommonJS 不一樣的地方：

- 靜態的 `import` 只能寫在模組最外層，引擎執行前就知道依賴關係。要依條件載入用 `await import()`。
- 相對路徑要寫完整副檔名，`'./math'` 會得到 `ERR_MODULE_NOT_FOUND`。
- 沒有 `require`、`__dirname`，改用 `import.meta.dirname`、`import.meta.filename`。
- 匯入的是即時綁定，匯出方改了值，這邊看得到，但這邊不能重新指派。

## 兩邊混用

ESM 可以直接 `import` CommonJS 模組。反過來，新版 Node.js 可以用 `require` 載入 ES Modules，前提是那個模組和它載入的模組都沒有使用頂層 await。

```javascript
// use.cjs
const { add } = require('./math.js')
console.log(add(2, 3)) // 5
```

新專案直接用 ES Modules 就好。維護舊專案看到一堆 `require` 也不用急著全部改掉。細節看官方的 [Modules](https://nodejs.org/api/esm.html) 文件。

---
訂正：舊版說 Node.js 沒辦法直接用 import，現在早就原生支援了。
