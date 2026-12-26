---
title: Webpack 5 簡單的配置初探
date: 2021-10-08
updated: 2026-12-26
topic: 前端
tags:
  - webpack
summary: Webpack 把 JavaScript、CSS、圖片這些模組打包成瀏覽器用的檔案。從零設定 entry、output、mode、loader、plugin 到開發伺服器。
keyPoints:
  - "webpack 幫我們把 js、css、圖片等資源優化，打包（bundle）成一個或多個檔案。"
  - "webpack 4 以後不寫設定檔也能打包，預設入口是 src/index.js，輸出是 dist/main.js。"
faq:
  - q: "Webpack 是什麼？"
    a: "webpack 幫我們把 js、css、圖片等資源優化，打包（bundle）成一個或多個檔案。"
legacyPath: /blogs/other/2021/20211008_1.html
---

前端框架百百種，還有 TypeScript、SCSS、Less，可以幫我們快速開發網站。不過瀏覽器不管你用什麼框架，它只認識 HTML、CSS 和 JavaScript，所以上線前要轉成瀏覽器看得懂的樣子，這個過程叫打包或編譯。[Webpack](https://webpack.js.org/) 就是做這件事的工具：它幫我們把 js、css、圖片等資源優化，打包（bundle）成一個或多個檔案。

![示意圖：index.js 引用的模組被打包成 bundle](/images/posts/webpack5-config/01.svg)

現在開新專案不一定要選它（Vite 省事很多），但很多既有專案和腳手架底下是 Webpack，看得懂設定才不會手忙腳亂。

## 安裝

假設已經 `npm init -y`，目錄長這樣：

```text
webpack5-demo/
├─ src/
│  └─ index.js
└─ package.json
```

安裝到開發相依，`webpack-cli` 要一起裝：

```shell
npm install -D webpack webpack-cli
```

新版 `npm init` 會在 `package.json` 放 `"type": "commonjs"`，這時在 `src` 裡寫 `import` 會打包失敗。改成 `"type": "module"`，順便加上打包指令：

```json
{
  "type": "module",
  "scripts": {
    "build": "webpack"
  }
}
```

跑 `npm run build`，`src/index.js` 就被打包成 `dist/main.js`。webpack 4 以後不寫設定檔也能打包，預設入口是 `src/index.js`，輸出是 `dist/main.js`。

開發時不想每次手動打包，用 `npx webpack --watch`。設定檔不叫預設名稱時，用 `npx webpack --config myWebpackConfig.js`。

## Bundle 和 Loader

Webpack 從入口開始，沿著 `import` 和 `require` 一路找出相依的模組，建成一張相依圖，再打包。沒被引用到的檔案不會進去，就算它在 `src` 底下。

寫 Vue 或 React 很習慣在 JavaScript 裡 `import` CSS，可是 Webpack 原生只懂 JavaScript 和 JSON。要靠 **loader** 把其他檔案轉成它看得懂的模組。沒設定就 `import` CSS，會像這樣報錯：

![終端機截圖：缺少 CSS loader 時 Webpack 的解析錯誤](/images/posts/webpack5-config/02.png)

## 設定檔

根目錄放 `webpack.config.js`：

```javascript
import HtmlWebpackPlugin from 'html-webpack-plugin';
import path from 'node:path';

export default {
  mode: 'development',
  entry: './src/index.js',
  output: {
    path: path.resolve(import.meta.dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [new HtmlWebpackPlugin()],
};
```

```shell
npm install -D html-webpack-plugin style-loader css-loader
```

**entry**：從哪裡開始。預設 `./src/index.js`。

**output**：輸出到哪裡。`path.resolve(import.meta.dirname, 'dist')` 組出 `dist` 的絕對路徑，`import.meta.dirname` 是設定檔所在的資料夾（CommonJS 寫法裡的 `__dirname`）。檔名裡的 `[contenthash]` 會依內容產生雜湊，內容沒變檔名就不變，瀏覽器快取才用得好。`clean: true` 每次打包前清掉 `dist`，以前要另外裝 plugin。

**mode**：沒寫的話是 `production`，會壓縮程式碼、移除沒用到的匯出（[tree shaking](https://webpack.js.org/guides/tree-shaking/)，對 ES module 的 `import`/`export` 效果最好）。`development` 保留可讀性、方便除錯。上線記得用 `production`。

**module.rules**：`test` 用正規表示式挑檔案，`use` 指定 loader。多個 loader 是串起來的，像 Linux 的 pipe，但要特別注意順序是**由右至左**：上面是先 `css-loader` 解析 CSS，再 `style-loader` 把它塞進頁面。

**plugins**：loader 處理單一檔案做不到的事交給 plugin。[HtmlWebpackPlugin](https://webpack.js.org/plugins/html-webpack-plugin/) 會產生 HTML 並自動引入打包出來的檔案，檔名帶 hash 時特別需要它。也可以給它樣板：`new HtmlWebpackPlugin({ template: './src/index.html' })`。

![編輯器截圖：打包後 dist 資料夾的 index.html 自動引入 JS 檔](/images/posts/webpack5-config/03.png)

## 開發伺服器

```shell
npm install -D webpack-dev-server
```

```json
{
  "type": "module",
  "scripts": {
    "build": "webpack --mode production",
    "dev": "webpack serve"
  }
}
```

`npm run dev` 會起一個本機伺服器，改檔案就自動更新。

---

訂正：舊版漏裝 `webpack-cli`、沒有用 `-D`，也把 loader 說成 Webpack 4 改名為 Module。
