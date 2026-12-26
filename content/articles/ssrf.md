---
title: SSRF Server-Side Request Forgery
date: 2021-09-05
updated: 2026-12-26
topic: 其他
tags:
  - security
summary: SSRF 是騙你的伺服器替攻擊者發請求，打到外面碰不到的內網。這篇用路徑注入和網址繞過兩個例子說明，再寫一個檢查目標網址的函式。
keyPoints:
  - "SSRF 是攻擊者控制伺服器發出請求的目標，讓伺服器替他存取內網或雲端的內部服務。"
  - "只要伺服器會依照使用者給的值去發請求，就有可能出現 SSRF。"
  - "防 SSRF 要用白名單限制目標、擋掉內部 IP，並且不自動跟隨轉址。"
faq:
  - q: "檢查網址開頭是不是我的網域就夠了嗎？"
    a: "不夠，網址裡 @ 前面的部分是帳號資訊，看起來像你的網域，實際連到的是 @ 後面的主機。"
  - q: "內網 API 需要驗證嗎？"
    a: "需要，只要有一台對外的伺服器可以被騙著發請求，內網就不再是安全的邊界。"
legacyPath: /blogs/other/2021/20210905_1.html
---

前端工程師比較常碰到的是 XSS 和 CSRF，但只要你會串 API、寫一點中介層（BFF），SSRF 就值得認識。SSRF 是攻擊者控制伺服器發出請求的目標，讓伺服器替他存取內網或雲端的內部服務。

就像要搶銀行得先知道裡面的格局，攻擊者通常也要猜到內網有什麼。可是 REST 風格的路徑很好猜，內網的 API 又常常因為「反正外面連不到」而沒做驗證。

![SSRF 示意圖：攻擊者的請求經過對外伺服器，被轉送到原本連不到的內部服務](/images/posts/ssrf/01.svg)

## 例子一：路徑注入

中介伺服器把使用者給的 `postId` 直接串進內部網址：

```javascript
const internal = express()
internal.all('/admin/posts/:id', (req, res) =>
  res.send(`已把文章 ${req.params.id} 改成 ${req.query.message}`),
)
internal.listen(3001)

const api = express()
api.get('/api/posts/:postId', async (req, res) => {
  const response = await fetch(`http://localhost:3001/${req.params.postId}/comments`)
  res.send(await response.text())
})
api.listen(3000)
```

本意是讀某篇文章的留言。但攻擊者把 `postId` 換成 URL 編碼過的另一段路徑：

```javascript
const attack = encodeURIComponent('admin/posts/1234?message=hacked&x=')
const response = await fetch(`http://localhost:3000/api/posts/${attack}`)
console.log(await response.text()) // 已把文章 1234 改成 hacked
```

Express 會先把 `%2F`、`%3F` 解碼，`req.params.postId` 裡就有了 `/` 和 `?`，內部請求整個被改道，原本的 `/comments` 變成查詢參數的尾巴。

修法是先驗格式，再編碼：

```javascript
if (!/^\d+$/.test(req.params.postId)) return res.status(400).end()
const url = `http://localhost:3001/posts/${encodeURIComponent(req.params.postId)}/comments`
```

## 例子二：讓你傳網址的功能

匯入遠端圖片、網址預覽、webhook，這些功能本來就是「使用者給網址，伺服器去抓」：

```javascript
app.post('/api/getImage', async (req, res) => {
  const response = await fetch(req.query.url) // 什麼都沒檢查
  res.send(Buffer.from(await response.arrayBuffer()))
})
```

傳 `http://192.168.0.1/config` 進來，它就乖乖去抓。在雲端上更危險，很多雲的 metadata 服務在 `169.254.169.254`，裡面可能有臨時憑證。AWS 的話要強制使用 IMDSv2。

只要伺服器會依照使用者給的值去發請求，就有可能出現 SSRF。

## 字串比對很容易繞過

```javascript
const url = 'https://images.example.com@127.0.0.1/config.js'

url.startsWith('https://images.example.com') // true
new URL(url).hostname // '127.0.0.1'
```

網址裡 `@` 前面的部分是帳號資訊，看起來像你的網域，實際連到的是 `@` 後面的主機。IP 還有很多寫法，`new URL` 會把 `http://2130706433/` 和 `http://127.1/` 都正規化成 `127.0.0.1`。所以一定要先解析，再比對 `hostname`。

## 檢查目標的函式

```javascript
import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'

const blocked = new BlockList()
for (const [net, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.168.0.0', 16],
]) blocked.addSubnet(net, prefix, 'ipv4')
for (const [net, prefix] of [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10]]) {
  blocked.addSubnet(net, prefix, 'ipv6')
}

const ALLOWED_HOSTS = new Set(['images.example.com'])

export async function assertSafeUrl(input, allowedHosts = ALLOWED_HOSTS) {
  const url = new URL(input)
  if (url.protocol !== 'https:') throw new Error('只接受 https')
  if (!allowedHosts.has(url.hostname)) throw new Error(`不在白名單：${url.hostname}`)
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true })
  for (const { address } of addresses) {
    if (blocked.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4')) {
      throw new Error(`指向內部位址：${address}`)
    }
  }
  return url
}
```

發請求時還要關掉自動轉址，不然對方回一個 `302` 指到內網，前面的檢查就白做了：

```javascript
const url = await assertSafeUrl(req.query.url)
const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) })
```

這個函式有一個補不到的洞：檢查時解析一次 DNS，`fetch` 連線時又解析一次，攻擊者可以讓兩次答案不同（DNS rebinding）。白名單只放自己信得過的網域時風險很小。如果功能本來就要接受任意網址，請在網路層限制這台伺服器能連到哪裡，或讓它走專門的對外 proxy。

## 其他要做的事

防 SSRF 要用白名單限制目標、擋掉內部 IP，並且不自動跟隨轉址。除此之外：

- 內部 API 也要做身分驗證和權限檢查。
- 不要把抓回來的原始回應或錯誤訊息直接丟給使用者。
- 對外服務用到的雲端權限給最小就好。

完整清單看 [OWASP 的 SSRF 防護指南](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)。

---
訂正：舊版的網址繞過範例 IP 寫錯（127.0.0.1 寫成 27.0.0.1），路徑注入範例也跑不起來。
