---
title: 用 Header 來讓網站更安全
date: 2021-09-06
updated: 2026-12-26
topic: 其他
tags:
  - security
summary: 幾個回應標頭就能讓瀏覽器幫你多擋一些攻擊。整理 Cookie 屬性、HSTS、CSP、nosniff、frame-ancestors 的作用，以及 nginx、Apache、Express 的設定。
keyPoints:
  - "安全標頭是伺服器告訴瀏覽器要套用哪些限制，屬於多一層保護，不能取代程式裡的防護。"
  - "nginx 的內層區塊只要自己寫了 add_header，外層的 add_header 預設就全部不會繼承。"
  - "Content-Security-Policy 建議先用 Report-Only 模式觀察，再切換成強制執行。"
faq:
  - q: "X-XSS-Protection 還要設嗎？"
    a: "不要啟用它，主流瀏覽器已經移除這個過濾器，要嘛不設，要嘛明確設成 0。"
  - q: "安全標頭可以用 meta 標籤設定嗎？"
    a: "大部分不行，CSP 可以但 frame-ancestors 等指令在 meta 裡無效，HSTS 和 X-Frame-Options 只能用回應標頭。"
legacyPath: /blogs/other/2021/20210906_1.html
---

瀏覽器本來就內建很多安全機制，有些要伺服器開口才會啟動。安全標頭是伺服器告訴瀏覽器要套用哪些限制，屬於多一層保護，不能取代程式裡的防護。

## Cookie 屬性

```text
Set-Cookie: __Host-sid=abc123; Secure; HttpOnly; SameSite=Lax; Path=/
```

- `Secure`：只在 HTTPS 傳送。
- `HttpOnly`：JavaScript 讀不到。
- `SameSite`：控制跨站請求要不要帶，和 [CSRF] 有關。
- `__Host-` 開頭的名稱：瀏覽器會要求必須有 `Secure`、`Path=/`、沒有 `Domain`，子網域就蓋不掉它。

## Strict-Transport-Security（HSTS）

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

告訴瀏覽器接下來 `max-age` 秒內，這個網域一律用 HTTPS 連。只有在 HTTPS 回應裡送出才有效。

`includeSubDomains` 會套到所有子網域，先確認每個子網域都有 HTTPS。`preload` 是另一回事：要送出這個字，再到 [hstspreload.org](https://hstspreload.org/) 登記，網域會被寫進瀏覽器內建清單，之後想退出很慢，想清楚再做。

## Content-Security-Policy（CSP）

用白名單告訴瀏覽器哪些資源可以載入、執行，主要防 [XSS]。

```text
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

| 指令 | 管什麼 |
| --- | --- |
| `default-src` | 下面沒寫到的資源類型的預設值 |
| `script-src` / `style-src` | JavaScript、CSS 來源 |
| `img-src` / `font-src` / `media-src` | 圖片、字型、影音 |
| `connect-src` | `fetch`、XHR、WebSocket 能連哪裡 |
| `frame-src` | 你的頁面能嵌誰 |
| `frame-ancestors` | 誰能嵌你的頁面 |
| `form-action` | 表單能送去哪 |
| `base-uri` | `<base>` 能指到哪 |

`base-uri`、`form-action`、`frame-ancestors` 不會吃 `default-src` 的值，要另外寫。

來源可以寫 `'self'`、`'none'`、網域（`https://*.example.com` 只比對子網域，母網域要另外列）、scheme（`data:`），還有 nonce 或 hash。`'unsafe-inline'` 和 `'unsafe-eval'` 能不用就不用，開了 CSP 防 XSS 的效果就少一大半。行內腳本改用 nonce，做法在 [XSS] 那篇。

老網站一開 CSP 常常整頁壞掉，因為第三方套件和行內樣式太多。先用只回報、不阻擋的版本跑一陣子：

```text
Content-Security-Policy-Report-Only: default-src 'self'; report-to csp
Reporting-Endpoints: csp="https://example.com/csp-reports"
```

舊的寫法是 `report-uri`，要相容舊瀏覽器可以兩個都放。確定沒有誤擋再切換成強制執行。

## X-Content-Type-Options

```text
X-Content-Type-Options: nosniff
```

瀏覽器有時會自己猜檔案類型（MIME sniffing），上傳的「假圖片」可能被當成別的東西解讀。加上 `nosniff` 就照 `Content-Type` 走，類型不對的 script 和 style 直接拒絕。前提是伺服器的 `Content-Type` 要給對。

## 防止被嵌入（clickjacking）

把你的網站用透明 `iframe` 疊在別的畫面上，讓人以為在點抽獎，其實點的是你網站上的按鈕。

```text
Content-Security-Policy: frame-ancestors 'none'
X-Frame-Options: DENY
```

新的做法是 `frame-ancestors`，`X-Frame-Options` 留給舊瀏覽器，只有 `DENY` 和 `SAMEORIGIN` 兩種值可用，以前的 `ALLOW-FROM` 已經失效。

## Referrer-Policy 和 Permissions-Policy

```text
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

前者控制跳到別的網站時帶多少網址資訊，免得路徑裡的敏感參數外流。後者把用不到的瀏覽器功能關掉。

## X-XSS-Protection

不要啟用它，主流瀏覽器已經移除這個過濾器，要嘛不設，要嘛明確設成 `0`。在還支援的舊瀏覽器上，它反而可能被利用。

## CORS 不是安全標頭

`Access-Control-Allow-Origin` 是在**放寬**同源政策，不是加強安全。要開就明確列出來源；帶 cookie（`Access-Control-Allow-Credentials: true`）時不能用 `*`，也不要把請求的 `Origin` 原封不動回填。

## 各種伺服器怎麼設

### nginx

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

指令是 `add_header`，結尾的 `always` 讓錯誤頁也帶標頭。這裡的範例只聽 80 方便本機測試，HSTS 要在 443 的 `server` 才有意義。

上面這份有個坑，是故意留的。`curl -I` 打 `/` 看得到所有安全標頭，打 `/assets/` 底下的檔案卻只剩 `Cache-Control`。nginx 的內層區塊只要自己寫了 `add_header`，外層的 `add_header` 預設就全部不會繼承。解法是把安全標頭抽成一個檔案，在需要的區塊 `include`。

### Apache

要啟用 `mod_headers`：

```text
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
```

### IIS

在 `Web.config` 裡：

```xml
<system.webServer>
  <httpProtocol>
    <customHeaders>
      <add name="X-Content-Type-Options" value="nosniff" />
      <add name="X-Frame-Options" value="DENY" />
    </customHeaders>
  </httpProtocol>
</system.webServer>
```

### Express

用 [Helmet](https://helmetjs.github.io/)，一行帶上一組預設值：

```javascript
import express from 'express'
import helmet from 'helmet'

const app = express()
app.use(helmet())
```

Helmet 9 需要 Node.js 22 以上。預設值裡 `X-XSS-Protection` 就是 `0`。想調整就傳選項，例如 `helmet({ xFrameOptions: { action: 'deny' } })`。

## 設完要檢查

`curl -I https://你的網站`，或開發者工具的 Network 面板看回應標頭。CSP 擋掉東西時主控台會有訊息。各標頭的建議值可以對照 [OWASP HTTP Headers 指南](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)。

---
訂正：舊版建議啟用 X-XSS-Protection、nginx 範例用了 Apache 的 Header 指令、HSTS 表格的 preload 說明貼錯。

[CSRF]: /articles/csrf
[XSS]: /articles/xss
