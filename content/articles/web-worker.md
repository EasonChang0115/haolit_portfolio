---
title: 趁機會來了解 Web Worker 吧
date: 2019-06-09
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 大量運算讓畫面卡住時，可以把它丟到 Web Worker。整理建立 worker、雙向傳訊息、錯誤處理、module worker，以及包成 Promise 的寫法。
keyPoints:
  - "Web Worker 讓一段 JavaScript 跑在主執行緒以外的另一條執行緒上。"
  - "postMessage 傳過去的是複本，不是同一個物件。"
  - "worker 裡碰不到 window 和 document。"
faq:
  - q: "Web Worker 可以操作 DOM 嗎？"
    a: "worker 裡碰不到 window 和 document。"
legacyPath: /blogs/frontEnd/2019/20190609_1.html
---

因為工作上的需要，接觸了 Web Worker。我當時的畫面要先做大量的圖形運算才能呈現，全部排成一條線在跑，畫面就卡頓，要做到畫面和運算分離還蠻有挑戰的。這篇整理比較常用到的部分。

JavaScript 平常只有一條主執行緒。`setTimeout`、事件處理、ajax 看起來像同時在做事，但你自己的程式還是一次只跑一段，一個迴圈跑三秒，畫面就凍三秒。Web Worker 讓一段 JavaScript 跑在主執行緒以外的另一條執行緒上。數學運算、圖片處理、大量資料檢索這類耗時的工作很適合丟過去。

## 建立 worker

worker 要寫在另一個檔案：

```javascript
// main.js
const worker = new Worker('worker.js');

worker.onmessage = (event) => {
  console.log('結果', event.data);
};

worker.postMessage({ type: 'sum', numbers: [1, 2, 3, 4] });
```

```javascript
// worker.js
self.addEventListener('message', (event) => {
  const { type, numbers } = event.data;
  if (type === 'sum') {
    self.postMessage(numbers.reduce((a, b) => a + b, 0));
  }
});
```

腳本必須同源。直接用 `file://` 打開 HTML 通常會失敗，要起一個本機伺服器。

雙方都用 `postMessage` 送、用 `message` 事件收。在物件裡放一個 `type` 欄位，worker 就可以依照它分派不同工作。

## 傳過去的是複本

postMessage 傳過去的是複本，不是同一個物件。瀏覽器用 [structured clone](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) 複製：`Date`、`Map`、`Set`、`ArrayBuffer` 都可以傳，函式和 DOM 節點不行，會丟 `DataCloneError`。

資料很大的時候，複製本身就很花時間。`ArrayBuffer` 可以改用「轉移」，不複製，直接換人持有：

```javascript
const buffer = new ArrayBuffer(8 * 1024 * 1024);
worker.postMessage(buffer, [buffer]);
console.log(buffer.byteLength); // 0，主執行緒這邊不能用了
```

## 錯誤和收工

```javascript
worker.onerror = (event) => {
  console.log(event.filename, event.lineno, event.message);
};

// 用完就關掉
worker.terminate();
```

worker 建立之後會一直活著、占記憶體，不用了就 `terminate()`，或在 worker 裡呼叫 `self.close()`。

## worker 裡能用什麼

worker 裡碰不到 `window` 和 `document`。所以它不能操作 DOM，全域物件是 `self`。可以用的有 `fetch`、`XMLHttpRequest`、計時器、`IndexedDB`、唯讀的 `location`、部分的 `navigator` 等等。

## 載入其他程式

傳統寫法是 `importScripts('a.js', 'b.js')`，同步載入、照順序執行。現在建議用 module worker，直接寫 `import`：

```javascript
// 建立時指定 type
const worker = new Worker('worker.js', { type: 'module' });
```

用 Vite 或 webpack 的話，寫 `new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })`，打包工具才找得到檔案。

## 包成 Promise

「送資料、等結果」這種一次性的工作，包成 Promise 配 `async`/`await` 很順手：

```javascript
function runInWorker(script, payload) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(script);
    worker.onmessage = (event) => {
      resolve(event.data);
      worker.terminate();
    };
    worker.onerror = (event) => {
      reject(new Error(event.message));
      worker.terminate();
    };
    worker.postMessage(payload);
  });
}
```

呼叫端就是 `const total = await runInWorker('worker.js', data)`。

每次都開一條新的 worker 有啟動成本，很頻繁的工作就開一條長住的，訊息裡帶一個 id 來對應請求和回應。

## 代價

用了之後畫面順很多，但也多了維護的問題：程式分成兩邊、除錯要切換、資料要搬來搬去。很多事情都是一體兩面。只跑幾毫秒的運算就留在主執行緒，搬過去的傳輸成本可能比運算還高。

---

訂正：舊版把 Application Cache 列為可用功能，它已經從瀏覽器移除。

參考資料

- [MDN：Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
- [阮一峰：Web Worker 使用教程](http://www.ruanyifeng.com/blog/2018/07/web-worker.html)
