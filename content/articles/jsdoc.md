---
title: JavaScript 的型別標註工具 JSDoc
date: 2022-04-18
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 不改副檔名，只靠註解就能得到型別提示和檢查。整理 JSDoc 的常用標籤、產生文件、在編輯器開啟型別檢查，以及用在 Vue。
keyPoints:
  - "除了用 TypeScript 彌補 JavaScript 弱型別的缺點以外，最方便的做法就是用 JSDoc 做型別標註。"
  - "可以直接把函式、變數的用法以註解的形式寫在程式碼裡，JSDoc 工具掃描後產生 HTML 文件網站。"
faq:
  - q: "用 JSDoc 做型別檢查需要寫 TypeScript 嗎？"
    a: "不用把檔案改成 .ts，但檢查的工作仍然是 TypeScript 在做。"
legacyPath: /blogs/frontEnd/2022/20220418_1.html
---

最近想優化專案的開發過程，除了用 TypeScript 彌補 JavaScript 弱型別的缺點以外，最方便的做法就是用 JSDoc 做型別標註。

![封面圖：JSDoc Documentation 字樣、JavaScript 標誌與程式碼畫面](/images/posts/jsdoc/01.png)

它類似 Javadoc 或 phpDocumentor，可以直接把函式、變數的用法以註解的形式寫在程式碼裡，JSDoc 工具掃描後產生 HTML 文件網站。VS Code 等編輯器也讀得懂這些註解，拿來做提示。

## 寫法

註解要用 `/**` 開頭（兩顆星號）。在 VS Code 的函式上面打 `/**` 按 Enter，參數會自動帶進註解：

![動畫：在編輯器中為函式加上 JSDoc 註解](/images/posts/jsdoc/02.gif)

### 變數

用 `@type`，型別放在 `{}` 裡：

```javascript
/** @type {number} */
let count = 1;

/** @type {string[]} */
const names = [];
```

### 函式

```javascript
/**
 * 兩個數字相加
 * @param {number} a - 第一個數字
 * @param {number} b - 第二個數字
 * @returns {number} 相加結果
 * @example sum(1, 2) // 3
 */
function sum(a, b) {
  return a + b;
}
```

參數名稱和說明中間用 `-` 分開，不是冒號。型別的寫法可以查[官方文件](https://jsdoc.app/tags-type)。

### 自訂型別

跟 TypeScript 的 `type`、`interface` 類似：

```javascript
/**
 * @typedef {object} ApiResponse
 * @property {object} data - API 回傳的資料
 * @property {number} status - HTTP 狀態碼
 */

/** @type {ApiResponse} */
const res = { status: 200, data: {} };
```

一行寫法是 `/** @typedef {{ data: object, status: number }} ApiResponse */`。

## 產生 HTML 文件

```shell
npm install --save-dev jsdoc
npx jsdoc my-file.js
```

預設輸出到 `out/` 資料夾。

## 讓編輯器真的檢查型別

註解寫了，型別錯了預設不會紅字。在檔案第一行加 `// @ts-check`，或整個專案在 `jsconfig.json` 打開：

```json
{
  "compilerOptions": {
    "checkJs": true
  },
  "include": ["src"]
}
```

之後 VS Code 就會照 JSDoc 檢查 `.js` 檔。不用把檔案改成 .ts，但檢查的工作仍然是 TypeScript 在做。想放進 CI，裝 `typescript` 跑 `npx tsc -p jsconfig.json --noEmit` 就行。

```javascript
// @ts-check
/** @param {number} n */
const double = (n) => n * 2;

double('2'); // 型別錯誤
```

![編輯器截圖：輸入函式名稱時，提示框顯示 JSDoc 寫的說明與型別](/images/posts/jsdoc/03.png)

## 把型別拆到獨立檔案

型別定義太長，可以集中放：

```javascript
// color.js
/**
 * @typedef {object} Color
 * @property {string} name
 * @property {boolean} dark
 */
export {};
```

`export {}` 是讓工具知道這個檔案是模組。要用的地方：

```javascript
/** @typedef {import('./color.js').Color} Color */

/** @type {Color} */
const black = { name: 'black', dark: true };
```

要注意一件事：`import('./color.js').Color` 是 TypeScript 看得懂的寫法，`jsdoc` 這個產生文件的工具讀不懂，會報型別表達式錯誤。箭頭函式型別 `(a: number) => number` 也一樣。兩邊都要用的專案，型別寫法保守一點。

## 用在 Vue

網路上很多 Vue 2 的寫法。Vue 3 要產生文件，可以裝 [jsdoc-vuejs](https://www.npmjs.com/package/jsdoc-vuejs)（這個套件從 2022 年後沒有更新，用之前先試一下）：

```shell
npm install --save-dev jsdoc jsdoc-vuejs @vue/compiler-sfc
```

設定檔 `jsdoc.json`，用 `npx jsdoc -c jsdoc.json` 執行：

```json
{
  "plugins": ["node_modules/jsdoc-vuejs"],
  "source": {
    "include": ["src"],
    "includePattern": "\\.(vue|js)$"
  }
}
```

元件裡這樣標：

```html
<script>
/**
 * 計數器
 * @vue-prop {Number} [step=1] - 每次加多少
 * @vue-data {Number} counter - 目前的值
 * @vue-event {Number} increment - 加完後送出目前的值
 */
export default {
  props: { step: { type: Number, default: 1 } },
  data() {
    return { counter: 0 };
  },
  methods: {
    increment() {
      this.counter += this.step;
      this.$emit('increment', this.counter);
    },
  },
};
</script>
```

如果目的是型別安全而不是文件網站，Vue 3 直接用 `<script setup lang="ts">` 比較實在。JSDoc 這招適合不想引入 TypeScript 建置流程的小專案或個人專案。

參考資料

- [JSDoc 官方文件](https://jsdoc.app/)
- [TypeScript：JSDoc Reference](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
