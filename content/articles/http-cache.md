---
title: 略懂非懂的 HTTP 快取
date: 2023-01-06
updated: 2026-12-26
topic: 前端
tags:
  - http
  - cache
summary: Cache-Control、ETag、Last-Modified 到底怎麼運作：新鮮度和重新驗證、no-cache 和 no-store 的差別，再用一個 Node.js 小伺服器實際看瀏覽器發了哪些請求。
keyPoints:
  - "快取還新鮮時瀏覽器直接使用，過期後才帶著 ETag 或 Last-Modified 去問伺服器。"
  - "no-cache 表示可以存但每次使用前要驗證，no-store 表示完全不要存。"
  - "檔名帶 hash 的靜態資源可以設很長的 max-age，HTML 則適合用 no-cache。"
faq:
  - q: "Cache-Control 的 max-age 和 Expires 同時存在時聽誰的？"
    a: "聽 max-age 的，回應裡有 max-age 時 Expires 會被忽略。"
  - q: "收到 304 代表什麼？"
    a: "代表資源沒有變，伺服器不會再傳一次內容，瀏覽器沿用手上的那一份。"
  - q: "可以用 meta 標籤控制瀏覽器快取嗎？"
    a: "不行，HTTP 快取要看回應標頭，要在伺服器或 CDN 上設定。"
legacyPath: /blogs/frontEnd/2023/20230106_1.html
---

快取是解決效能問題最常用的方法之一。但說到 HTTP 快取，你我大概都知道有 `ETag`、`If-Modified-Since` 這些 header，仔細講起來總覺得不踏實。或許看過大型網站的快取策略，卻沒實際用過，等真的遇到，免不了踩個坑。

快取有很多種：資料庫快取、伺服器快取、CDN 快取、HTTP 快取，連函式的結果都可以快取。這篇講 HTTP 快取：把回應存一份起來，條件符合就直接拿來用。好處是頁面更快、省流量和頻寬，伺服器負擔也小。

## 存在哪裡

在 DevTools 的 Network 面板會看到 `(memory cache)`、`(disk cache)` 或 `(ServiceWorker)`：

- memory cache：放記憶體，快，分頁關掉就沒了。
- disk cache：放硬碟，關掉瀏覽器再開還在。
- Service Worker：[一段獨立執行的程式](/articles/web-worker)，能攔截請求自己決定要回什麼，做得到離線。

放記憶體還是硬碟是瀏覽器自己決定的，我們能控制的是下面這些標頭。

## 兩個階段

![快取判斷流程：沒有快取就下載，有且新鮮就直接用，過期就向伺服器驗證](/images/posts/http-cache/01.svg)

常聽到的「強快取」和「協商快取」，對應規格裡的**新鮮度**和**重新驗證**。

### 還新鮮：連問都不問

```http
Cache-Control: max-age=31536000
Expires: Sat, 25 Dec 2027 07:28:00 GMT
```

`max-age` 是「從回應產生起幾秒內算新鮮」，31536000 秒就是 365 天。`Expires` 是 HTTP/1.0 就有的寫法，給一個到期的絕對時間，靠時鐘比對，時鐘不準就跟著不準。兩個都有的話聽 `max-age`。

什麼都沒給也不代表不快取。瀏覽器可能依 `Last-Modified` 自己猜一個新鮮時間（heuristic caching），所以最好明講。

### 過期了：拿憑證去問

過期不等於丟掉。瀏覽器帶著上次拿到的憑證問伺服器：

| 回應給的 | 下次請求帶的 | 比什麼 |
| --- | --- | --- |
| `ETag` | `If-None-Match` | 內容的版本標記 |
| `Last-Modified` | `If-Modified-Since` | 最後修改時間 |

沒變就回 `304 Not Modified`，不傳內容；變了就回 `200` 和新的內容。兩個同時帶的時候以 `If-None-Match` 為主。

`Last-Modified` 只精確到秒，而且檔案時間變了內容不一定變。`ETag` 比較準，但伺服器得花力氣產生。另外如果前面有好幾台機器，要確定同一份內容算出同一個 `ETag`，不然請求換一台就又整份重傳。

## no-cache 和 no-store

名字很容易誤會：

- `no-cache`：**可以存**，但每次使用前都要跟伺服器驗證。
- `no-store`：不要存。
- `private`：只能存在使用者的瀏覽器，CDN 這類共用快取不能存。個人化的內容要加。
- `immutable`：新鮮期間內容不會變，重新整理也不必驗證。

## 實際跑一次

```javascript
import http from 'node:http';
import { createHash } from 'node:crypto';

const files = {
  '/': ['text/html', 'no-cache', '<script src="/app.js"></script><script src="/config.js"></script><script src="/secret.js"></script><a href="/next">next</a>'],
  '/next': ['text/html', 'no-cache', '<script src="/app.js"></script><script src="/config.js"></script><script src="/secret.js"></script>'],
  '/app.js': ['text/javascript', 'max-age=60', 'console.log("app")'],
  '/config.js': ['text/javascript', 'no-cache', 'console.log("config")'],
  '/secret.js': ['text/javascript', 'no-store', 'console.log("secret")'],
};

http
  .createServer((req, res) => {
    const file = files[req.url];
    if (!file) return res.writeHead(404).end();
    const [type, cacheControl, body] = file;
    const etag = `"${createHash('sha1').update(body).digest('base64url')}"`;
    res.setHeader('content-type', type);
    res.setHeader('cache-control', cacheControl);
    if (cacheControl !== 'no-store') res.setHeader('etag', etag);

    const status = req.headers['if-none-match'] === etag ? 304 : 200;
    console.log(status, req.url);
    res.writeHead(status).end(status === 304 ? undefined : body);
  })
  .listen(3000);
```

開首頁、點連結到 `/next`、按一次重新整理。在 Chrome 跑的結果（三支 script 的先後可能不同）：

| 動作 | 伺服器收到 |
| --- | --- |
| 第一次開 `/` | `/`、`app.js`、`config.js`、`secret.js` 全部 200 |
| 點到 `/next` | `/next` 200、`secret.js` 200、`config.js` 304 |
| 重新整理 | `/next` 304、`secret.js` 200、`config.js` 304 |

`app.js` 在新鮮期間完全沒出現在伺服器上；`config.js` 每次都問但不重傳；`secret.js` 每次整份下載。強制重新整理（Ctrl 或 Cmd 加 Shift 加 R）則會跳過快取。

## 實務上怎麼設

- 檔名帶 hash 的 JS、CSS、圖片（`app.3f9a1c.js`）：`max-age=31536000, immutable`。內容變了檔名就變，不怕舊的。
- HTML：`no-cache`。每次確認一下，才拿得到指向新檔名的版本。
- 含個資的回應：`no-store`，或至少 `private, no-cache`。

以前常在網址後面接 `?version=1.0.0` 讓快取失效，現在打包工具直接把 hash 放進檔名。

`<meta http-equiv="Cache-Control">` 沒有用，HTTP 快取看的是回應標頭。開發時不想吃快取，勾 DevTools 的 Disable cache 就好。

## 關於 Push Cache

很多文章（包括我舊版這篇）會列出第四層 Push Cache，那是 HTTP/2 Server Push 用的。Chrome 從 106 起[預設停用 Server Push](https://developer.chrome.com/blog/removing-push)，現在不用考慮它；想讓瀏覽器提早載資源，改看 `preload` 或 `103 Early Hints`。

*更正：舊版把 `Expires` 不準歸因於時區（HTTP 日期一律是 GMT），也建議用 `meta` 標籤控制快取，兩者都不對。*

延伸閱讀：MDN 的 [HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)。
