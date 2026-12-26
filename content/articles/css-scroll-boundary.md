---
title: Css scroll 滾動邊界問題
date: 2019-05-14
updated: 2026-12-26
topic: 前端
tags:
  - css
  - javascript
summary: 錨點平滑捲動、沾黏元素、捲到底不要帶動外層、節流和 IntersectionObserver。很多以前要寫一堆 JavaScript 的捲動效果，現在幾行 CSS 或一個瀏覽器 API 就好。
keyPoints:
  - "scroll-behavior: smooth 一行 CSS 就能讓錨點跳轉變成平滑捲動。"
  - "overscroll-behavior: contain 可以讓內層捲到底時不再帶動外層頁面。"
  - "IntersectionObserver 一開始呼叫 observe 就會觸發一次回呼，之後在元素進出可視範圍時再觸發。"
faq:
  - q: "position: sticky 沒有效果，通常是什麼原因？"
    a: "常見原因是沒有設定 top 之類的偏移值，或是某個祖先元素的 overflow 讓它改黏在那個容器上。"
  - q: "圖片懶加載還需要自己寫 JavaScript 嗎？"
    a: "一般圖片不需要，在 img 標籤加上 loading=\"lazy\" 就可以了。"
legacyPath: /blogs/frontEnd/2019/20190514_4.html
---

`<a>` 的 `href` 寫上 `#id`，點下去畫面就跳到那個元素。問題是它用閃的，整個畫面直接換掉，使用者常常搞不清楚自己到哪了。

## 平滑捲動

以前 GitHub 上一堆套件在解這件事。`scroll-behavior: smooth` 一行 CSS 就能讓錨點跳轉變成平滑捲動：

```css
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

h2 {
  scroll-margin-top: 80px; /* 有固定頁首時，標題才不會被蓋住 */
}
```

外面那層 media query 是照顧在系統裡開了「減少動態效果」的人。

需要用程式觸發的話用 `scrollIntoView`：

```javascript
element.scrollIntoView({ behavior: 'smooth' })
```

## 沾黏元素

根據捲動把某個元素固定住，以前要寫一堆 JavaScript 監聽捲動，效能還不好。現在：

```css
.element {
  position: sticky;
  top: 50px;
}
```

`position: sticky` 沒有效果時，常見原因是沒有設定 `top` 之類的偏移值，或是某個祖先元素的 `overflow` 讓它改黏在那個容器上。另外它只在父元素的範圍內黏，父元素捲出畫面它就跟著走了。

## 捲到邊界不要帶到外層

彈窗或側邊欄裡有自己的捲軸，捲到底繼續滑，後面的整頁跟著動。這個叫 scroll chaining。`overscroll-behavior: contain` 可以讓內層捲到底時不再帶動外層頁面：

```css
.drawer {
  overflow-y: auto;
  overscroll-behavior: contain;
}
```

## 節流

`scroll` 事件觸發得非常密，回呼裡做太多事就會卡。可以用節流（throttle）限制頻率：

```javascript
function throttle(action, wait = 1000) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last < wait) return
    last = now
    action.apply(this, args)
  }
}
```

和畫面有關的更新，用 `requestAnimationFrame` 讓它一個畫格最多跑一次：

```javascript
function rafThrottle(action) {
  let scheduled = false
  return function (...args) {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      action.apply(this, args)
    })
  }
}

window.addEventListener('scroll', rafThrottle(updateProgress), { passive: true })
```

專案裡已經有 Lodash 的話，直接用它的 `throttle`。

## IntersectionObserver

只是想知道「某個元素進到畫面了沒」，根本不用監聽 `scroll`。

```javascript
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      console.log(entry.target.id, entry.isIntersecting, entry.intersectionRatio)
    }
  },
  { rootMargin: '0px', threshold: [0] },
)

observer.observe(document.querySelector('#box'))
```

IntersectionObserver 一開始呼叫 `observe` 就會觸發一次回呼，之後在元素進出可視範圍時再觸發。所以不要假設被叫到就代表元素出現了，要看 `entry.isIntersecting`。

| 選項 | 作用 | 預設 |
| --- | --- | --- |
| `root` | 用哪個元素當可視範圍 | 瀏覽器視窗 |
| `rootMargin` | 把可視範圍往外推或往內縮，寫法像 `margin` | `0px` |
| `threshold` | 可見比例到多少時通知，可以給陣列 | `0` |

不看了用 `unobserve(元素)`，整個收掉用 `disconnect()`。

## 無限捲動

在清單最後放一個空元素當哨兵，它快進到畫面時就載下一批：

```javascript
const list = document.querySelector('#list')
const sentinel = document.querySelector('#sentinel')
let count = 0

function loadMore() {
  for (let i = 0; i < 50; i++) {
    const item = document.createElement('li')
    item.textContent = `第 ${++count} 筆`
    list.append(item)
  }
}

new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) loadMore()
  },
  { rootMargin: '200px' },
).observe(sentinel)
```

回呼只在「進出狀態改變」時觸發。如果一批資料太少、哨兵載完還留在畫面裡，它不會再叫你，一批要給夠多，或載完後自己再檢查一次。

懶加載呢？一般圖片不需要，在 `img` 標籤加上 `loading="lazy"` 就可以了。要做的是背景圖、或進畫面才初始化元件這種事，才用 `IntersectionObserver`。

---
訂正：舊版說 IntersectionObserver 的回呼只在進入和離開時呼叫兩次；scroll-behavior 早已不只 Chrome 和 Firefox 支援。
