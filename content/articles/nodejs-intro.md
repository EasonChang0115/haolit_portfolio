---
title: V8、Node.js 介紹、安裝
date: 2019-12-10
updated: 2026-12-26
topic: 後端
tags:
  - javascript
  - node
summary: Node.js 讓 JavaScript 可以跑在瀏覽器以外。這篇講它和 V8 的關係、單執行緒為什麼還能同時服務很多請求、現在該裝哪一版，以及怎麼執行和除錯。
keyPoints:
  - "Node.js 是一個 JavaScript 執行環境，用 V8 引擎執行程式，再加上讀寫檔案、網路等瀏覽器沒有的能力。"
  - "Node.js 的 JavaScript 跑在單一執行緒上，靠非阻塞 I/O 和事件迴圈同時處理很多連線。"
  - "正式專案建議安裝 LTS 版本的 Node.js。"
faq:
  - q: "Node.js 是一種程式語言嗎？"
    a: "不是，語言仍然是 JavaScript，Node.js 是讓它在瀏覽器以外執行的環境。"
  - q: "單執行緒的 Node.js 適合做大量運算嗎？"
    a: "不適合直接放在主執行緒做，長時間的運算會讓所有請求一起等，要改用 worker_threads 或交給別的服務。"
legacyPath: /blogs/backEnd/2019/20191210_1.html
---

V8 是 Google 開發的開源 JavaScript 引擎，Chrome 就是用它把 JavaScript 編譯成機器碼。Node.js 是一個 JavaScript 執行環境，用 V8 引擎執行程式，再加上讀寫檔案、網路等瀏覽器沒有的能力。有了這些，JavaScript 就能寫伺服器、寫命令列工具。

在 [Node.js 的原始碼](https://github.com/nodejs/node)裡，`src` 是用 C++ 寫的核心，`lib` 是用 JavaScript 寫的內建模組。反過來，`window`、`document` 這些是瀏覽器給的，Node.js 裡沒有。

## 單執行緒怎麼撐很多連線

Node.js 的 JavaScript 跑在單一執行緒上，靠非阻塞 I/O 和事件迴圈同時處理很多連線。讀檔、查資料庫這些需要等的事，交出去之後就先做別的，好了再回頭執行你給的函式：

```javascript
import { readFile } from 'node:fs/promises'

setTimeout(() => console.log('timer'), 0)
readFile(new URL(import.meta.url), 'utf8').then(() => console.log('讀完了'))
console.log('先印這行')
```

「先印這行」一定第一個出現，另外兩行要等手上的同步程式跑完。

代價是主執行緒只有一條。如果某個請求在上面算了三秒，其他人就等三秒。大量運算要改用 `worker_threads` 或拆到別的服務。

## 安裝

到[官方網站](https://nodejs.org/)下載，選 LTS（長期支援版）。寫這次更新時（2026 年 12 月）最新的 LTS 是 26 版。另一個 Current 版本是正在累積新功能的版本，不是壞掉的測試版，只是支援期短，正式專案建議安裝 LTS 版本的 Node.js。各版本的時程看 [Node.js Release](https://github.com/nodejs/Release)。

專案多的話，裝版本管理工具比較省事，例如 [nvm](https://github.com/nvm-sh/nvm) 或 [fnm](https://github.com/Schniz/fnm)，每個專案用自己的版本。

```bash
node -v
npm -v
```

## 執行程式

只打 `node` 會進入互動模式（REPL），像瀏覽器的 console，按兩次 `Ctrl+C` 離開。平常是把程式寫在檔案裡：

```bash
node index.js
node --watch index.js   # 存檔後自動重跑
```

現在的版本也能直接跑簡單的 `.ts` 檔，它只是把型別拿掉，不做型別檢查，型別檢查還是要靠 `tsc`。

## 除錯

`console.log` 當然可以。要一行一行看，用 VS Code 最方便：行號左邊點一下設中斷點，開一個「JavaScript Debug Terminal」，在裡面照常執行 `node index.js`，跑到中斷點就會停下來。

不用 VS Code 的話，`node --inspect-brk index.js` 之後打開 Chrome 的 `chrome://inspect`，就能用熟悉的 DevTools 除錯。

下一步可以看 [Node.js 模組原理]。

---
訂正：舊版把 Current 版本說成測試版，也把 Node.js 說成一串程式模組。

[Node.js 模組原理]: /articles/nodejs-modules
