---
title: Cookie、Session 扮演什麼角色
date: 2020-03-17
updated: 2026-12-26
topic: 後端
tags:
  - cookie
  - session
  - node
summary: HTTP 不記得你是誰，Cookie 和 Session 補上這一塊。兩者的差別、Cookie 的安全屬性，以及 Express 怎麼寫。
keyPoints:
  - "Cookie 和 Session 讓 Client 與 Server 能記住彼此的狀態，彌補 HTTP 無法記錄狀態的缺點。"
  - "Session 的資料放在伺服器上，瀏覽器只拿到一個 ID。"
faq:
  - q: "設了 HttpOnly，使用者就改不了 Cookie 嗎？"
    a: "HttpOnly 只是讓 JavaScript 讀不到，使用者自己打開開發者工具照樣能改。"
legacyPath: /blogs/backEnd/2020/20200317_1.html
---

HTTP 是無狀態的：伺服器回完這個請求就忘了，下一個請求進來，它不知道是同一個人。設計簡單、快，但「登入之後記得我」這種事就做不到。Cookie 和 Session 讓 Client 與 Server 能記住彼此的狀態，彌補 HTTP 無法記錄狀態的缺點。

## Cookie

Cookie 是存在瀏覽器裡的小資料，單一個大約 4KB，以 key=value 組成。伺服器在回應裡用 `Set-Cookie` 標頭叫瀏覽器記下來，之後瀏覽器對符合網域和路徑的請求，會自動用 `Cookie` 標頭帶回去。

在開發者工具的 Application 面板可以看到每個網站存了哪些 Cookie。

### 瀏覽器端讀寫

```javascript
// 寫入
document.cookie = 'myName=Jason';
document.cookie = 'username=bob; max-age=10; path=/'; // 10 秒後過期
document.cookie = 'theme=dark; expires=Fri, 01 Jan 2100 00:00:00 GMT; path=/';

// 讀取：一整串字串
console.log(document.cookie);
```

`expires` 用的是 GMT 時間格式。讀出來只有名稱和值，看不到過期時間那些屬性。

### 幾個重要屬性

- `HttpOnly`：JavaScript 讀不到，網頁被 XSS 時偷不走它。
- `Secure`：只在 HTTPS 送出。
- `SameSite`：控制跨站請求要不要帶，用來擋 [CSRF](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF)。
- `Max-Age` / `Expires`：多久過期，沒設就是關掉瀏覽器工作階段後失效。

注意 `HttpOnly` 只是讓 JavaScript 讀不到，使用者自己打開開發者工具照樣能改。所以 Cookie 裡的東西伺服器不能直接相信。另外每個請求都會帶著它，塞太多會拖慢傳輸。

## Session

Session 的資料放在伺服器上，瀏覽器只拿到一個 ID。這個 ID 通常就放在 Cookie 裡。伺服器收到 ID，查出對應的資料。使用者看不到也改不了內容。

## Express 實作

```shell
npm install express cookie-parser express-session
```

```javascript
const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const app = express();
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000, // 毫秒，這裡是一小時
    },
  }),
);

app.get('/cookie', (req, res) => {
  res.cookie('key', 'value', { maxAge: 10 * 1000, httpOnly: true });
  res.json(req.cookies);
});

app.get('/visit', (req, res) => {
  req.session.views = (req.session.views ?? 0) + 1;
  res.send(`你來了 ${req.session.views} 次`);
});

app.listen(3000);
```

幾個容易踩的點：

- Express 的 `maxAge` 單位是毫秒，寫 `10` 就是 0.01 秒。
- 讀 Cookie 是 `req.cookies`，Session 是 `req.session`。
- `secure: true` 在沒有 HTTPS 的本機開發環境，Cookie 根本不會送出。
- `secret` 不要寫死在程式裡。
- 預設的 MemoryStore 只適合開發，正式環境要換成 Redis 之類的 store，重啟才不會全部登出、多台伺服器也能共用。

## 怎麼選

要放的是主題顏色這種無所謂被看到的偏好，Cookie 就好。身分和權限放 Session。

Session 的缺點是佔伺服器資源，上萬人同時在線就有負擔。常見的替代是 JWT 這類把狀態簽章後交給客戶端的做法，省了查表，但要提前讓某個 token 失效就麻煩了。不是誰比較好，看你在意哪一邊。

---

訂正：舊版 `maxAge` 單位寫錯、讀取用了 `request.cookie`、寫 session 時漏了 `req.`。

參考資料

- [白話 Session 與 Cookie：從經營雜貨店開始](https://medium.com/@hulitw/session-and-cookie-15e47ed838bc)
- [express-session](https://github.com/expressjs/session)
