---
title: 優化關鍵渲染路徑
date: 2021-11-22
updated: 2026-12-26
topic: 前端
tags:
  - performance
summary: 讓畫面早點出來的做法：分批載入、減少阻擋渲染的 CSS、用 media 屬性拆樣式表、讓 script 用 defer 或 async，並用一個小伺服器實際看載入順序。
keyPoints:
  - "不符合目前裝置條件的 media 樣式表仍然會下載，但不會阻擋渲染。"
  - "defer 的 script 等 HTML 解析完才按順序執行，async 的 script 一下載完就執行。"
  - "async 和 defer 下載時都不會阻擋解析，但 async 執行的當下仍然會中斷解析。"
faq:
  - q: "script 要用 defer 還是 async？"
    a: "會操作 DOM 或彼此有先後順序的用 defer，像流量分析這種獨立的腳本用 async。"
  - q: "把 CSS 寫成 inline 一定比較快嗎？"
    a: "不一定，inline 省掉一次請求，但無法被瀏覽器單獨快取，通常只放首屏需要的那一小段。"
legacyPath: /blogs/frontEnd/2021/20211122_1.html
---

從輸入 URL 到頁面展示，中間發生了什麼？很多前端都被問過。其中解析和渲染這一段就是[關鍵渲染路徑](/articles/critical-rendering-path)，這篇講怎麼把它縮短。

最直接影響首次畫面時間的是 DOM 和 CSSOM 這兩步。

## 先給一部分

等愈久，使用者離開的機率愈高。所以不必等整頁好了才顯示，先把骨架（頁首、區塊）給出去，其他用到再載。

框架也有對應的工具，例如 React 的 `lazy` 加 `Suspense`：

```jsx
import { lazy, Suspense } from 'react';

const Comments = lazy(() => import('./Comments.js'));

function Post() {
  return (
    <Suspense fallback={<p>留言載入中</p>}>
      <Comments />
    </Suspense>
  );
}
```

`Comments` 的程式碼會另外打包，畫到它的時候才下載。

## CSS 不要擋路

瀏覽器什麼時候才開始畫畫面？

A. DOM 建好之後
B. CSS 下載完、CSSOM 建好之後

答案是 B。Render Tree 需要 DOM 和 CSSOM 兩個，所以 `head` 裡的樣式表沒到，畫面就不會出來。

### 讓 CSS 小一點

沒用到的樣式拿掉、檔案壓縮，是效果最直接的。BEM、OOCSS 這類命名方式讓選擇器淺一點、重複少一點，主要好處是好維護，對解析速度的幫助通常很有限。

### inline CSS

把首屏需要的那一小段樣式直接寫在 `<style>` 裡，少一次請求。整份都塞進去反而不好，因為每頁都要重新下載。

### media 屬性

```html
<link rel="stylesheet" href="print.css" media="print">
<link rel="stylesheet" href="wide.css" media="screen and (min-width: 600px)">
<link rel="stylesheet" href="landscape.css" media="(orientation: landscape)">
```

條件不符合目前裝置的樣式表還是會下載，只是不阻擋渲染，下載的優先權也比較低。把響應式或列印樣式拆出去，首次載入就輕一點。

## JavaScript

JavaScript 很特別，它可以新增、修改、刪除 DOM，所以瀏覽器解析到一般的 `<script>` 就得停下來：下載、等前面的 CSS 處理完、執行，然後才繼續。

下面兩種寫法畫面結果一樣，差別是第一種多一個要下載的關鍵資源：

```html
<p>Awesome page <script src="write.js"></script> is awesome.</p>
<p>Awesome page <script>document.write(' with JavaScript');</script> is awesome.</p>
```

（`document.write` 只是拿來示範，現在不建議用。）

### 放在 body 底部

剛學前端時前輩都會說：script 要寫在 `<body>` 最下面。有想過為什麼嗎？因為解析器遇到 script 會停下來，放在前面的話，後面的內容就出不來；而且 script 想操作的 DOM 可能還沒建出來，就會出錯。

### async 和 defer

```html
<script src="analytics.js" async></script>
<script src="app.js" defer></script>
```

![一般 script、async、defer 在解析、下載、執行上的時間差異](/images/posts/optimize-critical-rendering-path/01.svg)

- `async`：下載時不停止解析，下載完立刻執行，執行時解析會暫停。多個 `async` 誰先到誰先跑。
- `defer`：下載時不停止解析，等 HTML 解析完才照順序執行，執行完才觸發 `DOMContentLoaded`。

`type="module"` 的 script 預設就像 `defer`。

## 實際跑一次

用 Node.js 開一個會故意拖慢回應的小伺服器，網址上的 `ms` 是延遲毫秒數：

```javascript
import http from 'node:http';

const page = `<!doctype html>
<head>
  <meta charset="utf-8">
  <script>
    window.log = (m) => console.log(Math.round(performance.now()), m);
    document.addEventListener('DOMContentLoaded', () => log('DOMContentLoaded'));
    window.addEventListener('load', () => log('load'));
  </script>
  <script src="/async.js?ms=100" async></script>
  <script src="/defer.js?ms=600" defer></script>
  <link rel="stylesheet" href="/style.css?ms=400">
</head>
<body>
  <script>log('inline script, color = ' + getComputedStyle(document.body).color)</script>
  <p>Hello</p>
  <script src="/sync.js?ms=800"></script>
  <img src="/image.svg?ms=1500">
  <script>log('parser reached the end')</script>
</body>`;

const types = { css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' };

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/') {
      res.setHeader('content-type', 'text/html');
      return res.end(page);
    }
    const [name, ext] = url.pathname.slice(1).split('.');
    const bodies = {
      css: 'body { color: red }',
      js: `log('${name}.js')`,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>',
    };
    res.setHeader('content-type', types[ext] ?? 'text/plain');
    setTimeout(() => res.end(bodies[ext]), Number(url.searchParams.get('ms') ?? 0));
  })
  .listen(3000, () => console.log('http://localhost:3000'));
```

存成 `server.mjs`、跑 `node server.mjs`，開瀏覽器看 console。在 Chrome 跑到的結果（毫秒每次會有點不同）：

```text
108 async.js
412 inline script, color = rgb(255, 0, 0)
809 sync.js
810 parser reached the end
811 defer.js
811 DOMContentLoaded
1514 load
```

`async.js` 一到就執行。inline script 明明沒有要下載東西，卻等到 412 毫秒，因為它前面的 CSS 還沒好。`defer.js` 在 600 毫秒就到了，還是等解析完才跑。圖片只影響 `load`。

## 整理一下

1. HTML、CSS、JavaScript 都可以縮小、壓縮、設好[快取](/articles/http-cache)。
2. CSS 阻擋渲染：瘦身、首屏的部分 inline、用 `media` 拆開。
3. JavaScript 阻擋解析：用 `defer` 或 `async`。

*更正：舊版說 `async` 和 `defer` 都不會停止解析，`async` 執行時其實會。*

延伸閱讀：web.dev 的 [Critical rendering path](https://web.dev/learn/performance/understanding-the-critical-path)、MDN 的 [`<script>` 元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script)。
