---
title: 你以為 JavaScript 不會出現 Memory leaks 嗎？
date: 2023-09-30
updated: 2026-12-26
topic: 前端
tags:
  - performance
summary: 專案上線後，某個功能用 20 分鐘瀏覽器就崩潰，最後抓到是錄音功能的記憶體洩漏。整理 GC 怎麼判斷、常見的洩漏情形、怎麼找，以及我當時怎麼改。
keyPoints:
  - "已經不需要、卻還被某條參照鏈抓著的東西，就是記憶體洩漏。"
  - "GC 看的是「還到不到得了」，不是「你還用不用」。"
  - "使用任何瀏覽器 API 時，都要留意誰還抓著你的物件。"
faq:
  - q: "JavaScript 有垃圾回收，為什麼還會記憶體洩漏？"
    a: "GC 看的是「還到不到得了」，不是「你還用不用」。"
legacyPath: /blogs/frontEnd/2023/20230930_1.html
---

最近專案上線後，某個功能大約用 20 分鐘，瀏覽器就開始變很慢，甚至崩潰、必須重開。搞得工程師和 QA 都在瘋狂更新測試，一直看到底哪裡出問題，最後才發現是記憶體洩漏。可是 JavaScript 不是有 GC（垃圾回收）嗎？而且變數用完我也都有設成 `null` 啊。

那個功能有用到錄音，是不是哪邊的 track 還是 stream 沒被回收？反覆修正測試後終於解決，就寫下來順便研究一下 JavaScript 的記憶體管理。

以前在做研發工程師寫 C/C++ 的時候，最頭痛的就是指標和記憶體管理，要自己 `malloc`、自己 `free`。JavaScript 不用，但也因此很容易完全不管它。

## GC 怎麼判斷該回收誰

記憶體的生命週期不管哪個語言都是配置、使用、釋放。JavaScript 在你建立值的時候配置，釋放交給 GC。

GC 從根（`window` 或 `global`）出發沿著參照走，走得到的物件標記起來，走不到的清掉，這叫 mark-and-sweep。

![示意圖：從 root 沿參照走得到物件 1、2、3，物件 4 沒有任何參照指到它，所以被回收](/images/posts/js-memory-leaks/01.svg)

所以重點是：GC 看的是「還到不到得了」，不是「你還用不用」。<span class="emphasis">已經不需要、卻還被某條參照鏈抓著</span>，就是 memory leak。細節可以看 [MDN 的記憶體管理](https://developer.mozilla.org/zh-TW/docs/Web/JavaScript/Memory_management)。

## 常見的洩漏情形

### 不小心建立全域變數

```javascript
function createGlobal() {
  leaking = '變成全域變數'; // 沒有宣告
}
createGlobal();
console.log(leaking); // 變成全域變數
```

全域變數整個頁面的壽命都不會被回收。用嚴格模式（ES modules 預設就是）會直接丟 `ReferenceError`。

### 閉包一直累積

```javascript
function createLogger() {
  const history = [];
  return (message) => {
    history.push(message);
    return history.length;
  };
}

const log = createLogger();
log('a');
console.log(log('b')); // 2
```

只要 `log` 還活著，`history` 就回收不掉，而且每呼叫一次就長大一點。定時器、事件監聽、傳給第三方套件的 callback 都是同樣的狀況。

### 事件監聽器沒拆

掛在 `window`、`document` 這種長壽物件上的 listener，會一直抓著它用到的變數，直到你 `removeEventListener`。監聽器和它掛的 DOM 一起被丟掉、又沒有別人參照時，是會一起回收的。

```javascript
const controller = new AbortController();
window.addEventListener('resize', () => console.log('resize'), {
  signal: controller.signal,
});

// 不需要的時候
controller.abort();
```

只需要觸發一次的話加 `{ once: true }`。在 React 裡就是 `useEffect` 記得回傳清除函式。

### 沒有上限的快取

```javascript
const cache = new Map();
let user = { name: 'Peter', id: 12345 };
cache.set(user, `${user.name} has an id of ${user.id}`);

user = null;
console.log(cache.size); // 1
```

`user` 清掉了，`Map` 還抓著那個物件。改用 [`WeakMap`](https://developer.mozilla.org/zh-TW/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)，key 沒有其他參照時，整筆資料就可以被回收。如果 key 是字串，`WeakMap` 幫不上忙，要自己限制筆數。

### 移除了 DOM，但變數還指著

```javascript
let box = document.createElement('div');
document.body.appendChild(box);
box.remove(); // 畫面上沒了，box 還指著它

box = null; // 這樣才回收得掉
```

## 怎麼找

可以用 Chrome DevTools 的 [Memory 面板](https://developer.chrome.com/docs/devtools/memory-problems)：操作前拍一張 heap snapshot，重複操作幾次再拍一張，比較哪種物件的數量一直增加。

![開發者工具截圖：Memory 面板的堆積快照列出各種物件佔用的大小](/images/posts/js-memory-leaks/02.png)

- Shallow size：物件本身占的大小。
- Retained size：回收這個物件後總共能釋放多少，主要看這個。
- Distance：從根走幾步到得了它。

程式裡也可以用 [`performance.measureUserAgentSpecificMemory()`](https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory) 量，但它還是實驗性功能，只有部分瀏覽器支援，頁面也要開啟 cross-origin isolation 才能用。

## 說說我遇到的問題

我用 `MediaRecorder` 錄麥克風，因為需要一段一段的錄音檔，所以會一直 `stop()` 再 `start()`。出問題的程式簡化後長這樣：

```javascript
const audioContext = new AudioContext();
let mediaRecorder = null;

async function start() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const analyser = audioContext.createAnalyser();
  const source = audioContext.createMediaStreamSource(stream);
  source.connect(analyser);

  mediaRecorder = new MediaRecorder(stream);
  mediaRecorder.addEventListener('stop', () => {
    stream.getTracks().forEach((track) => track.stop());
    source.disconnect();
    mediaRecorder = null;
  });
  mediaRecorder.start();
}
```

每次 `start()` 都生一組新的 stream、source、recorder。我在 `stop` 事件裡停掉 track、斷開連線、設成 `null`，快照裡物件還是一直往上加：

![開發者工具截圖：名為 afterRecorder 的堆積快照裡有 320 個 MediaRecorder 和 402 個 MediaStream](/images/posts/js-memory-leaks/03.png)

到底是誰抓著它們，我當時沒有追到瀏覽器內部。最後的解法是照單例模式的想法改寫：麥克風和音訊節點只建立一次，重複使用，每一段只換 recorder。

```javascript
let session = null;

function getSession() {
  session ??= navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    audioContext.createMediaStreamSource(stream).connect(analyser);
    return { stream, audioContext, analyser };
  });
  return session;
}

async function recordSegment(ms) {
  const { stream } = await getSession();
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.addEventListener('dataavailable', (event) => chunks.push(event.data));
  const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve));
  recorder.start();
  setTimeout(() => recorder.stop(), ms);
  await stopped;
  return new Blob(chunks, { type: recorder.mimeType });
}

// 整個功能結束時才關掉
async function release() {
  if (!session) return;
  const { stream, audioContext } = await session;
  stream.getTracks().forEach((track) => track.stop());
  await audioContext.close();
  session = null;
}
```

大部分情況設成 `null` 之後，物件沒有別的參照就會被回收。可是一旦交給瀏覽器 API 或第三方套件，你清掉自己手上的那份未必夠。所以使用任何瀏覽器 API 時，都要留意誰還抓著你的物件。有提供 `close`、`disconnect`、`abort` 的就呼叫。

通常前端開發時也不會特別注意這塊，都是效能變差了才回頭查，所以會查比背規則重要。

---

訂正：舊版說事件監聽器一律會阻止回收、原始型別一定放在 stack，說法太絕對。

參考資料

- [Monitor your web page's total memory usage with measureUserAgentSpecificMemory](https://web.dev/articles/monitor-total-page-memory-usage)
- [Debugging memory leaks - HTTP 203](https://www.youtube.com/watch?v=YDU_3WdfkxA)
- [身為 JS 開發者，你應該要知道的記憶體管理機制](https://medium.com/starbugs/%E8%BA%AB%E7%82%BA-js-%E9%96%8B%E7%99%BC%E8%80%85-%E4%BD%A0%E4%B8%8D%E8%83%BD%E4%B8%8D%E7%9F%A5%E9%81%93%E7%9A%84%E8%A8%98%E6%86%B6%E9%AB%94%E7%AE%A1%E7%90%86%E6%A9%9F%E5%88%B6-d9db2fd66f8)
- [Causes of Memory Leaks in JavaScript and How to Avoid Them](https://www.ditdot.hr/en/causes-of-memory-leaks-in-javascript-and-how-to-avoid-them)
