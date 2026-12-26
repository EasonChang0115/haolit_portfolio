---
title: CSRF Cross-site request forgery
date: 2021-09-03
updated: 2026-12-26
topic: 其他
tags:
  - security
summary: CSRF 是別的網站借用你已經登入的身分送出請求。這篇用兩個本機伺服器把攻擊跑一次，再比較 SameSite、CSRF token、Sec-Fetch-Site 這幾種防禦各擋住什麼。
keyPoints:
  - "CSRF 是惡意網站讓瀏覽器帶著你的 cookie，向你登入過的網站送出你沒打算送的請求。"
  - "攻擊者讀不到這個請求的回應，傷害來自請求本身造成的改變，例如轉帳或改密碼。"
  - "防 CSRF 通常是 CSRF token 或來源檢查當主力，再加上 SameSite cookie 多一層保護。"
faq:
  - q: "設了 SameSite=Lax 還需要 CSRF token 嗎？"
    a: "建議還是要，因為 SameSite 看的是站而不是來源，同一個網域底下的其他子網域送來的請求仍然會帶上 cookie。"
  - q: "API 只收 JSON 是不是就不怕 CSRF？"
    a: "只收 application/json 可以擋掉 HTML 表單，但前提是伺服器真的檢查 Content-Type，而且 CORS 沒有開放給不該開的來源。"
  - q: "檢查 Referer 可以擋 CSRF 嗎？"
    a: "檢查 Origin 或 Referer 是有效的輔助手段，但標頭缺席時要想好怎麼處理，不能直接放行。"
legacyPath: /blogs/other/2021/20210903_1.html
---

就算前端什麼秘密都沒放，伺服器上的操作還是可能被別人借你的手做掉。CSRF（Cross-site request forgery，跨站請求偽造，也叫 one-click attack 或 session riding）就是這類攻擊。CSRF 是惡意網站讓瀏覽器帶著你的 cookie，向你登入過的網站送出你沒打算送的請求。

## 怎麼發生的

![CSRF 流程圖：使用者登入銀行網站拿到 cookie，之後打開惡意網站，惡意網站讓瀏覽器對銀行送出帶著 cookie 的轉帳請求](/images/posts/csrf/01.svg)

1. 你登入了某個網站，瀏覽器存下 session cookie。
2. 你在另一個分頁點開惡意網站。
3. 惡意網站讓瀏覽器對原本那個網站送請求，例如自動送出一張表單。
4. 瀏覽器照規矩把該網站的 cookie 一起帶上，伺服器看起來就是你本人在操作。

整個過程中攻擊者沒有拿到你的 cookie，也不需要拿到。攻擊者讀不到這個請求的回應，傷害來自請求本身造成的改變，例如轉帳或改密碼。

同源政策為什麼沒擋住？因為它主要限制的是「讀」別的來源的資料。表單送出、`<img src>` 這類跨來源的「寫」和嵌入，本來就是允許的。

2006 年 Netflix 就被發現過[這種漏洞](https://appsecnotes.blogspot.com/2009/01/netflix-csrf-revisited.html)，惡意頁面只用一張看不見的圖片就能把影片加進你的片單：

```html
<img src="http://www.netflix.com/JSON/AddToQueue?movieid=70110672" width="1" height="1">
```

所以第一條規則：`GET` 不要拿來改資料。

## 實際跑一次

準備一個假銀行 `bank.mjs`，用 Express 寫。啟動時帶參數決定要開哪個防禦：`none`、`lax`、`token`。

```javascript
import express from 'express'
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'

const MODE = process.argv[2] // none | lax | token
const app = express()
const sessions = new Map()
app.use(express.urlencoded({ extended: false }))

const getSession = (req) => sessions.get(/sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1])

app.get('/login', (req, res) => {
  const sid = randomUUID()
  sessions.set(sid, { balance: 1000, csrf: randomBytes(32).toString('hex') })
  res.cookie('sid', sid, { httpOnly: true, ...(MODE === 'lax' ? { sameSite: 'lax' } : {}) })
  res.redirect('/')
})

app.get('/', (req, res) => {
  const session = getSession(req)
  if (!session) return res.status(401).send('請先登入')
  res.send(`<p id="balance">${session.balance}</p>
<form method="POST" action="/transfer">
  <input type="hidden" name="csrf" value="${session.csrf}">
  <input name="amount" value="1"><button>轉帳</button>
</form>`)
})

function validToken(session, token) {
  const expected = Buffer.from(session.csrf)
  const actual = Buffer.from(String(token ?? ''))
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

app.post('/transfer', (req, res) => {
  const session = getSession(req)
  if (!session) return res.status(401).send('沒有 cookie')
  if (MODE === 'token' && !validToken(session, req.body.csrf)) {
    return res.status(403).send('token 不對')
  }
  session.balance -= Number(req.body.amount)
  res.send(`剩下 ${session.balance}`)
})

app.listen(3000)
```

惡意網站 `evil.mjs` 只做一件事，打開就自動送表單：

```javascript
import express from 'express'

const app = express()
app.get('/', (req, res) => {
  res.send(`<form method="POST" action="http://localhost:3000/transfer">
  <input type="hidden" name="amount" value="500">
</form>
<script>document.forms[0].submit()</script>`)
})
app.listen(4000, '127.0.0.1')
```

`localhost` 和 `127.0.0.1` 對瀏覽器來說是不同的站，剛好拿來模擬。在 Chrome 先開 `http://localhost:3000/login`，再開 `http://127.0.0.1:4000/`，結果如下：

| 模式 | 攻擊結果 |
| --- | --- |
| `none` | 剩下 500，錢轉走了 |
| `lax` | 沒有 cookie，被擋下 |
| `token` | token 不對，被擋下（自己網站的表單照常能轉） |

`none` 那一列值得多看一眼。Chrome 對沒寫 `SameSite` 的 cookie 會預設當成 `Lax`，怎麼還是轉走了？因為這個「預設的 Lax」有一個寬限：cookie 設定後兩分鐘內，跨站的 `POST` 還是會帶上。而且不是每個瀏覽器都有這個預設。所以 `SameSite` 要自己明確寫出來。

## 防禦一：SameSite cookie

```text
Set-Cookie: sid=abc123; Secure; HttpOnly; SameSite=Lax; Path=/
```

| 值 | 跨站請求帶不帶 cookie |
| --- | --- |
| `Strict` | 一律不帶，從別的網站點連結進來也會像沒登入 |
| `Lax` | 只有使用者點連結這類的頂層 `GET` 導頁會帶 |
| `None` | 照常帶，必須同時設 `Secure` |

一般網站用 `Lax` 就蠻剛好的。要注意「同站」（site）和「同源」（origin）不一樣：`a.example.com` 和 `b.example.com` 是不同來源，卻是同一個站。任何一個子網域被攻下來，`SameSite` 就幫不上忙。

## 防禦二：CSRF token

原理很簡單：在自己網站的頁面放一個猜不到的值，送請求時一定要帶回來。惡意網站讀不到你的頁面，就拿不到這個值。上面 `token` 模式就是這種做法，正式名稱是 Synchronizer Token Pattern。

- token 要用密碼學等級的亂數產生，並綁在使用者的 session 上。
- 一個 session 用同一個 token 通常就夠了，每次請求都換反而容易讓「上一頁」或多分頁壞掉。
- 用表單就放隱藏欄位，用 `fetch` 就放自訂標頭。

```javascript
const token = document.querySelector('meta[name="csrf-token"]').content
await fetch('/transfer', {
  method: 'POST',
  headers: { 'X-CSRF-Token': token, 'Content-Type': 'application/json' },
  body: JSON.stringify({ amount: 1 }),
})
```

不想在伺服器存狀態的話，可以用 **Signed Double-Submit Cookie**：token 放一份在 cookie、一份跟著請求送，而且 token 要用伺服器的金鑰做 HMAC 簽章、內容包含 session 識別。只比對「兩份一不一樣」的陽春版已經不建議用，因為攻擊者如果能從子網域塞 cookie，兩份就都由他決定了。

多數框架都有內建的 CSRF 防護，能用就用，不要自己刻。

## 防禦三：檢查請求從哪來

現代瀏覽器會自動帶 `Sec-Fetch-Site` 標頭，網頁裡的 JavaScript 改不了它：

```javascript
app.use((req, res, next) => {
  const safe = ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
  const site = req.get('sec-fetch-site')
  if (!safe && site && site !== 'same-origin') return res.status(403).send('跨來源請求')
  next()
})
```

舊瀏覽器不會送這個標頭，所以正式環境要再退回去比對 `Origin`。

檢查 `Referer` 呢？我原本這篇說 JavaScript 可以偽造它，這是錯的。用 `Object.defineProperty` 改 `document.referrer` 只改到那個頁面裡讀到的值，送出去的標頭不會變。真正的問題是它可能整個不見，例如頁面設了 `<meta name="referrer" content="no-referrer">`。檢查 `Origin` 或 `Referer` 是有效的輔助手段，但標頭缺席時要想好怎麼處理，不能直接放行。

## 只收 JSON 夠不夠

HTML 表單只能送 `GET` 和 `POST`，`Content-Type` 只有 `application/x-www-form-urlencoded`、`multipart/form-data`、`text/plain` 三種。只收 `application/json` 可以擋掉 HTML 表單，但前提是伺服器真的檢查 `Content-Type`，而且 CORS 沒有開放給不該開的來源。哪天要支援檔案上傳，這道防線就默默消失了，所以它只能當附加條件。

## XSS 會讓以上全部失效

如果攻擊者能在你的網站上執行 JavaScript，他就在「同源」裡面，token 讀得到，請求也能直接發。所以 [XSS] 要先防好。

防 CSRF 通常是 CSRF token 或來源檢查當主力，再加上 SameSite cookie 多一層保護。更完整的清單看 [OWASP 的 CSRF 防護指南]。

---
訂正：舊版說 JavaScript 能竄改送出的 Referrer、表單能送 PUT 和 DELETE，兩者都不對；Triple-Submit Cookie 不是通行的做法，已移除。

[XSS]: /articles/xss
[OWASP 的 CSRF 防護指南]: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
