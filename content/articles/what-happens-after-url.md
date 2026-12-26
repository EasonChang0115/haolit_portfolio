---
title: 輸入網址後，瀏覽器經歷了什麼？
date: 2023-01-15
updated: 2026-12-26
topic: 前端
tags:
  - performance
summary: 面試常考題。從解析網址、快取、DNS、TCP 與 TLS、HTTP 回應，一路到畫面渲染，每一段可以優化什麼。
keyPoints:
  - "HTML 解析完會變成 DOM Tree。"
  - "版面配置 Layout 決定出每個元素在頁面上的位置。"
  - "最後經過 Paint 將計算結果轉為實際的像素，繪製在畫面上。"
faq:
  - q: "快取命中時還會送請求嗎？"
    a: "還新鮮的快取直接拿來用，連請求都不送。"
legacyPath: /blogs/frontEnd/2023/20230115_1.html
---

「輸入網址後，瀏覽器經歷了什麼？」這個問題從以前到現在，面試時常常被翻出來問，因為它可深可淺。我們到底了解多少、以後可以優化的地方有多少？學得越多，這份答案卷一張 A4 越寫不完。

這裡走一遍主要路線，不追求寫完。

![流程圖：解析網址、查快取、DNS 查詢、建立連線、HTTP 請求回應、解析、Layout、Paint](/images/posts/what-happens-after-url/01.svg)

## 一、誰在做事

現在的瀏覽器是多程序（multi-process）架構：Browser process、Renderer process、GPU process、Network service 等等，每個 process 裡又有好幾條 thread。分開的好處是一個分頁掛掉不會拖垮整個瀏覽器。

你在網址列按下 Enter，Browser process 先判斷這是網址還是搜尋字串。是網址就解析出協定、主機、路徑。

## 二、先看快取

網路請求能省就省。瀏覽器依照之前回應的 `Cache-Control`、`Expires` 判斷手上的副本還能不能用。還新鮮的快取直接拿來用，連請求都不送。過期了但有 `ETag` 或 `Last-Modified`，就帶著去問伺服器，沒變的話回 `304`，不用重新下載內容。如果網站有 Service Worker，它還可以在這之前攔截請求。

順帶一提，不是只有 `200` 能快取，`301`、`404` 這些在某些條件下也可以。

## 三、DNS：問 IP

網址裡是網域名稱，要先換成 IP。瀏覽器和作業系統各有快取，沒有的話問 DNS resolver；resolver 也沒有，才一層一層問：根伺服器、頂級域（例如 `.tw`）、最後是管這個網域的權威伺服器。

## 四、建立連線

`http` 和 `https` 傳統上都跑在 TCP 上。TCP 用三次握手建立連線：

![時序圖：Client 送 SYN，Server 回 SYN＋ACK，Client 再送 ACK](/images/posts/what-happens-after-url/02.svg)

`https` 再加一次 TLS 握手，確認憑證、協商金鑰（現在說 SSL 多半指的是 TLS）。結束連線時是四次揮手。

HTTP/3 則換了一條路，跑在基於 UDP 的 QUIC 上，傳輸和加密的握手合在一起，少了來回次數。

## 五、請求與回應

瀏覽器送出請求，伺服器回應狀態碼、標頭和內容。在開發者工具的 Network 面板可以看到 Request URL、Method、Status Code、Remote Address，以及回應標頭裡的快取策略、`Content-Type`。瀏覽器會依類型決定怎麼處理，也會做安全檢查，例如惡意網站警告、跨來源讀取限制。

## 六、解析與渲染

Renderer process 接手：

1. HTML 解析完會變成 DOM Tree
2. CSS 解析完會變成 CSSOM Tree
3. 兩者合起來計算樣式，得到要畫出來的元素（Render Tree）
4. 版面配置 Layout 決定出每個元素在頁面上的位置
5. 最後經過 Paint 將計算結果轉為實際的像素，繪製在畫面上

實際上是邊收邊解析，不會等整份 HTML 到齊。遇到沒有 `defer` 或 `async` 的 `<script>` 會停下來等它，CSS 則會擋住渲染。這就是[關鍵渲染路徑優化](https://web.dev/learn/performance/understanding-the-critical-path)在處理的事。

很多東西是「知道」但不「了解」，我希望透過不斷查，至少做到知其所以然。串接 API、優化載入速度的時候，這張地圖很好用：先找出慢在哪一段，再對症下藥。

---

訂正：舊版說只有狀態碼 200 會快取。

參考資料

- [從內部來看瀏覽器到底在做什麼？](https://www.cythilya.tw/2018/11/10/inside-look-at-modern-web-browser/)
- [瀏覽器學習筆記](https://chanchandev.com/Front-End/Browser/inside-browser-2/2715917952/)
- [MDN：HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
