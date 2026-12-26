---
title: 關鍵渲染路徑
date: 2021-10-31
updated: 2026-12-26
topic: 前端
tags:
  - performance
summary: 瀏覽器把 HTML、CSS 和 JavaScript 變成畫面的步驟：DOM、CSSOM、Render Tree、Layout、Paint，以及 CSS 和 script 會卡住哪裡、DOMContentLoaded 和 load 差在哪。
keyPoints:
  - "關鍵渲染路徑是瀏覽器把 HTML、CSS 和 JavaScript 轉成畫面像素所經過的步驟。"
  - "CSS 會阻擋渲染，一般的 script 會阻擋 HTML 解析。"
  - "DOMContentLoaded 不會等圖片，load 會等整頁的資源載入完成。"
faq:
  - q: "什麼是 CSSOM？"
    a: "CSSOM 是瀏覽器解析 CSS 之後建立的樹狀結構，記錄各個節點要套用的樣式。"
  - q: "display: none 的元素會出現在 Render Tree 裡嗎？"
    a: "不會，但 visibility: hidden 的元素會，因為它仍然佔版面空間。"
  - q: "為什麼 script 要等 CSS？"
    a: "script 可能會讀取元素的樣式，瀏覽器要先把它前面的樣式表處理完，才能給出正確的值。"
legacyPath: /blogs/frontEnd/2021/20211031_1.html
---

在 SPA 盛行的今天，網頁要載的常常是很大的 JS、CSS 或一堆圖片，很容易開站之後一片空白停很久，使用者體驗不好。縮小、壓縮、延遲載入都要做，但最重要的還是理解瀏覽器怎麼把資源變成畫面，才知道從哪裡下手。

瀏覽器把 HTML、CSS 和 JavaScript 轉成畫面上的像素，中間經歷的步驟就叫 Critical Rendering Path（關鍵渲染路徑）。

![HTML 轉成 DOM、CSS 轉成 CSSOM，兩者合成 Render Tree 後做 Layout 和 Paint](/images/posts/critical-rendering-path/01.svg)

有兩個數字可以衡量它：

1. 關鍵資源數（critical resources）：第一次畫出畫面之前，一定要處理完的檔案數量。
2. 關鍵路徑長度（critical path length）：最少要幾次 round trip。發出請求到收到回應算一次，兩個資源同時請求算同一次。

數字愈大，畫面就愈晚出來。例如：

```html
<html>
  <head>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <div>Hello World!</div>
    <img src="awesome.jpg" />
    <script src="index.js"></script>
  </body>
</html>
```

HTML、`style.css`、`index.js` 是三個關鍵資源，圖片不算。CSS 和 JS 可以同時下載，所以路徑長度是 2：第一趟拿 HTML，第二趟拿 CSS 和 JS。

## HTML 變成 DOM

HTML 規格定義了怎麼處理收到的資料，像 `<>` 有特殊含義，代表一個 token。解析器一邊切 token，一邊用 token 建立節點，開始標籤和結束標籤之間的就是子節點。節點也帶著自己的屬性，例如 `img` 的 `src`。

重要的是 DOM 是一段一段建起來的。HTML 不必全部到齊，瀏覽器就能先處理前面的部分，甚至先畫出來。伺服器先把頁首送出去、慢的內容後面再補，靠的就是這個特性。

## CSS 變成 CSSOM

CSS 也會經過 token、節點，最後組成 CSS Object Model。跟 HTML 不同的是，樣式表要整份處理完才能用。原因是 CSS 是層疊的，後面的規則可以蓋掉前面的，如果邊讀邊畫，上一秒長這樣、下一秒又變那樣。所以 CSS 是阻擋渲染（render-blocking）的資源，檔案愈肥，畫面愈晚出來。

想知道某個元素最後算出來的樣式，可以用 [`getComputedStyle()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle)，DevTools 的 Performance 面板裡這一步叫 Recalculate style。

## Render Tree

有了 DOM 和 CSSOM，接下來把兩者合成 Render Tree，只放要畫出來的東西：

1. 走過 DOM，`head`、`script`、`meta` 這些不顯示的節點略過。
2. 每個可見的節點找出對應的樣式規則套上去，`display: none` 的整棵拿掉。
3. 得到帶著內容和樣式的節點。

小測驗，下面這段畫面上會出現什麼字、什麼顏色？先猜再往下看。

```html
<style>
  p { color: blue; }
  span { color: red; }
  p span { display: none; }
  div span { color: green; }
</style>
<p>Hello <span>web</span> world</p>
<div>Hi <span>there</span></div>
```

答案：第一行是藍色的「Hello world」，`web` 那個 `span` 被 `display: none` 拿掉了。第二行是黑色的「Hi」加綠色的「there」，`div span` 的優先權比 `span` 高。

## Layout

Render Tree 有了，但每個節點的大小和位置還不知道。瀏覽器從根節點開始算每個東西的幾何形狀，這步叫 Layout。

還記得這段嗎？

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

它告訴手機瀏覽器：排版用的視窗寬度等於裝置寬度。沒寫的話，多數手機瀏覽器會用大約 980px 來排，再整頁縮小。轉向時寬度變了，就會重新排版。

Layout 的成本在於它常常不只做一次。JavaScript 改了尺寸或內容，瀏覽器就可能重新排版，改得愈頻繁愈卡。

## Paint

排版完就把 Render Tree 畫成螢幕上的像素。之後畫面有變動，瀏覽器會重畫需要更新的區域，一個頁面開啟過程中常常畫很多次。

再一個小測驗。前面那個有 `style.css` 和 `index.js` 的頁面，把這幾件事排出順序：建 DOM、建 CSSOM、下載 CSS 和 JS、執行 JS、合成 Render Tree、排版和繪製。

大致是：下載 CSS 和 JS → 建 CSSOM → 執行 JS → DOM 建完 → 合成 Render Tree → 排版、繪製。DOM 從一開始就在邊讀邊建，只是走到 `script` 會停下來等。瀏覽器也可能在停下來之前，先把已經解析到的內容畫出來。

## DOMContentLoaded 和 load

- `DOMContentLoaded`：HTML 解析完，`defer` 和 module script 也執行完就觸發，不等圖片和 `async` script。
- `load`：圖片、樣式表這些整頁的資源都載入完才觸發。

```javascript
document.addEventListener('DOMContentLoaded', () => {
  // DOM 可以操作了
});

window.addEventListener('load', () => {
  // 圖片等資源也到齊了
});
```

jQuery 的 `$(document).ready()` 對應的是前者，不是等所有資源。以前把 `script` 放在 `body` 最底下，也是為了讓它執行時前面的 DOM 已經存在。

DevTools 的 Network 面板底部可以看到 DOMContentLoaded、Load、Finish 三個時間。會發現不用等每個資源到齊，畫面就已經出來了：**第一次繪製不需要所有資源**。

知道了這些步驟，就大概知道哪裡能優化，接著看[優化關鍵渲染路徑](/articles/optimize-critical-rendering-path)。

*更正：舊版把 jQuery 的 `ready` 和 `load` 事件混在一起，兩者等的東西不一樣。*
