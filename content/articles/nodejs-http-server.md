---
title: 用 Node.js 建立一個基礎的 Http 伺服器
date: 2019-12-23
updated: 2026-12-26
topic: 後端
tags:
  - node
  - javascript
summary: 不靠框架，用內建的 http 模組寫一個伺服器：讀網址和查詢參數、接 POST 的 JSON、回狀態碼。做過一次就知道 Express 幫你省了什麼。
keyPoints:
  - "Node.js 的 http 模組讓你的程式自己就是 HTTP 伺服器，不需要另外架 Apache。"
  - "解析請求網址要用 URL 物件，url.parse 是不建議再使用的舊 API。"
  - "請求內容是分段到達的串流，要收完才能解析。"
faq:
  - q: "為什麼改了程式，瀏覽器看到的還是舊結果？"
    a: "伺服器啟動時就把程式讀進去了，要重新啟動，或用 node --watch 讓它自動重啟。"
  - q: "正式專案要直接用 http 模組嗎？"
    a: "通常會用 Express、Fastify 或 Hono 這類框架，路由、解析內容、錯誤處理都不用自己刻。"
legacyPath: /blogs/backEnd/2019/20191223_1.html
---

用 PHP 寫網站時，接 HTTP 請求這件事交給 Apache，PHP 只管產生內容。Node.js 不一樣，它的 `http` 模組讓你的程式自己就是 HTTP 伺服器，不需要另外架 Apache。寫一個 Node.js 應用，等於連伺服器一起實作。

## 最小版本

```javascript
// index.mjs
import { createServer } from 'node:http'

createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
  response.end('哈囉')
}).listen(8080)
```

`node index.mjs` 之後打開 `http://localhost:8080` 就看得到了。

`createServer` 收一個函式，每次有請求進來就執行一次，這就是事件驅動。它拿到兩個參數：`request` 是對方送來的東西（方法、網址、標頭、內容），`response` 是你要回的東西。`Content-Type` 記得帶 `charset=utf-8`，不然中文可能變亂碼。

## 路由、查詢參數、POST

```javascript
import { createServer } from 'node:http'

const server = createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url, 'http://localhost')

  if (request.method === 'GET' && pathname === '/') {
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('哈囉')
  } else if (request.method === 'GET' && pathname === '/path') {
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify(Object.fromEntries(searchParams)))
  } else if (request.method === 'POST' && pathname === '/echo') {
    readJson(request)
      .then((body) => {
        response.writeHead(200, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify(body))
      })
      .catch(() => {
        response.writeHead(400).end('JSON 格式錯誤')
      })
  } else {
    response.writeHead(404).end('Not Found')
  }
})

async function readJson(request) {
  let raw = ''
  request.setEncoding('utf8')
  for await (const chunk of request) {
    raw += chunk
    if (raw.length > 1_000_000) throw new Error('太大了')
  }
  return JSON.parse(raw)
}

server.listen(8080, () => console.log('http://localhost:8080'))
```

```bash
curl 'localhost:8080/path?value=123&value2=456'   # {"value":"123","value2":"456"}
curl -d '{"a":"中文"}' localhost:8080/echo          # {"a":"中文"}
```

幾件事：

- `request.url` 只有路徑和查詢字串，所以 `new URL` 要給第二個參數當基底。解析請求網址要用 URL 物件，`url.parse` 是不建議再使用的舊 API，新版 Node.js 呼叫它會印出警告。
- 請求內容是分段到達的串流，要收完才能解析。`setEncoding` 讓中文不會在分段的地方被切壞，大小上限則避免有人塞爆記憶體。
- `response.end()` 一定要呼叫，不然對方會一直等。
- 用瀏覽器打開時會多看到一個 `/favicon.ico` 的請求，那是瀏覽器自己要的。

## 然後呢

路由一多，這串 `if` 很快就沒辦法看了。通常會用 Express、Fastify 或 Hono 這類框架，路由、解析內容、錯誤處理都不用自己刻。不過底下還是這一套，出問題時看得懂。

---
訂正：舊版用 url.parse 解析網址，狀態碼傳成字串。
