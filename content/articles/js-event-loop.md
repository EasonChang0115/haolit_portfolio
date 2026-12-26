---
title: Javascript Event Loop
date: 2019-03-23
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: JavaScript 一次只做一件事，為什麼網路請求不會卡住畫面？整理呼叫堆疊、task、microtask 和畫面渲染的先後順序。
keyPoints:
  - "JavaScript 一次只跑一段程式，等待的工作由瀏覽器處理，完成後把回呼排進佇列。"
  - "呼叫堆疊清空後會先把 microtask 全部做完，才輪到下一個 task。"
  - "長時間佔住呼叫堆疊的程式會讓畫面無法更新，也無法回應點擊。"
faq:
  - q: "setTimeout 設 0 毫秒會馬上執行嗎？"
    a: "不會，回呼要等目前的程式和所有 microtask 做完，才輪得到它。"
  - q: "瀏覽器和 Node.js 的事件迴圈一樣嗎？"
    a: "不一樣，基本觀念相同，但 Node.js 分成多個階段，還多了 process.nextTick。"
legacyPath: /blogs/frontEnd/2020/20200323_1.html
---

寫一般網站很少會注意 Event Loop，等到大量操作畫面、非同步呼叫一多，不懂它就會常常卡住。

常聽到 JavaScript 是單執行緒，一次只執行一段程式，那非同步是怎麼做到的？

## 呼叫堆疊

呼叫堆疊（call stack）記錄目前執行到哪裡。呼叫函式就疊上去，`return` 就拿掉。

```javascript
const multiply = (a, b) => a * b
const square = (n) => multiply(n, n)
function printSquare(n) {
  console.log(square(n))
}
printSquare(4) // 16
```

如果某個函式跑很久，後面的全部都得等，畫面也凍住，這叫阻塞（blocking）。這段期間點擊也不會有反應。無窮迴圈就是一直卡著；無窮遞迴則是堆疊一直長，最後丟 `RangeError`。

如果網路請求也在堆疊上乾等，伺服器慢一點整個頁面就死了。

## 事件迴圈

JavaScript 一次只跑一段程式，等待的工作由瀏覽器處理，完成後把回呼排進佇列。事件迴圈做的事就是：堆疊空了，從佇列拿下一個來跑。

![事件迴圈示意圖：呼叫堆疊清空後，先清空 microtask 佇列，接著視需要渲染畫面，再取一個 task](/images/posts/js-event-loop/01.svg)

佇列不只一種：

| | 有哪些 |
| --- | --- |
| task | `setTimeout`、`setInterval`、點擊鍵盤等事件、網路回應、`MessageChannel` |
| microtask | Promise 的 `then`、`await` 之後的程式、`queueMicrotask`、`MutationObserver` |

順序是：跑完一個 task，把 microtask **全部**清空（過程中新加的也算），瀏覽器視需要重新渲染，再拿下一個 task。渲染不是每個 task 後面都做，通常跟著螢幕更新頻率。

## 猜猜看順序

```javascript
console.log('1 同步')

setTimeout(() => console.log('5 task'), 0)

Promise.resolve()
  .then(() => console.log('3 microtask'))
  .then(() => console.log('4 microtask 裡新增的'))

console.log('2 同步')
```

答案就是數字的順序。呼叫堆疊清空後會先把 microtask 全部做完，才輪到下一個 task，所以 `setTimeout` 就算設 0 也排最後。

換成 `async` / `await`：

```javascript
async function load() {
  console.log('b')
  await null
  console.log('d')
}

console.log('a')
load()
console.log('c')
// a b c d
```

`await` 之前是同步的，之後的部分等於放進 `then`。

因為 microtask 要清空才會往下走，一直在 microtask 裡排新的 microtask，畫面一樣會卡死。要讓瀏覽器喘口氣，得用 task 把工作切開，或丟給 [Web Worker]。

## Node.js

瀏覽器和 Node.js 的事件迴圈不一樣，基本觀念相同，但 Node.js 分成多個階段，還多了 `process.nextTick`，它比 Promise 的回呼更早執行。細節看 [Node.js 的說明](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)。

## 推薦影片

Philip Roberts 的 [What the heck is the event loop anyway?](https://www.youtube.com/watch?v=8aGhZQkoFbQ)，看動畫比看文字清楚很多。規格在 [HTML Standard](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)。

---
訂正：舊版說無窮迴圈會讓堆疊一直增加而記憶體溢出，也把 process.nextTick 放在瀏覽器的清單裡。

[Web Worker]: /articles/web-worker
