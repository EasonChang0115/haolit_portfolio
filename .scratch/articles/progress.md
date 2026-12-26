# 進度（2026-12-26 文章系統完成，待併入介面分支後複查）

## 已完成
- 31 篇在 `content/articles/`，圖片在 `public/images/posts/`。
- 文章列表、文章頁、主題、標籤、搜尋；轉址接到 `next.config.ts`；sitemap、RSS、robots、llms.txt、Markdown 版、JSON-LD、各篇分享圖。
- `docs/content-inventory.md` 已更新。About 改由介面分支處理。

## 檢查結果
- 測試 69 個、型別、lint、build 通過。
- 正式版：31 篇在 1440 與 390 寬度沒有破圖、水平溢出、缺替代文字、標題跳級、壞錨點。
- 關掉 JavaScript：31 篇的 H1、重點、內文可讀；列表 31 篇全部顯示。搜尋需要 JavaScript。
- 67 個舊網址：31 個 308 到新文章，36 個 307 到主題頁或文章列表，目的地都是 200。
- 模擬手機（CPU 4 倍降速）抽查 5 篇：LCP 約 0.8 秒、CLS 0、點擊回應 32ms 以內。

## 併入介面分支後要做
- `/contact` 目前 404（導覽預先載入會在 console 報錯）、`/og-default.png` 目前 404：兩者都在介面分支。合併後重跑逐頁檢查。
- sitemap 的 `/contact`、`/projects/<slug>` 由介面分支加入。
- 部署時 www.haolit.net 要轉到 haolit.net（canonical 用無 www）。
- useEffect 那篇的 CodePen 嵌入在無頭瀏覽器回 403，要用一般瀏覽器確認。

## 線上舊站查核結果（寫盤點時用）
- 正式網址是 haolit.net，不是 haolit.cc。https://haolit.net 會 302 到 https://www.haolit.net。
- 67 篇在線上都打得開。任何路徑（含不存在的頁面、rss.xml、sitemap.xml）都回 200 和首頁 HTML，內容由瀏覽器端載入；所以舊站實際上沒有 RSS 和 sitemap。
- 缺圖和盤點一致：14 篇，全部屬於「更新」。31 篇「保留」沒有缺圖。
- 分享圖（og:image）改用 haolit.net 檢查後，失效從 22 篇降到 14 篇。
- 「保留」文章裡確定失效的外部連結：`www.csie.ntnu.edu.tw/~u91029/Algorithm.html`（404）、`www.isjs.cn/?p=1066`（404）、`twmht.github.io/blog/posts/design-pattern/bridge.html`（404）、`www.dofactory.com/javascript/design-patterns/bridge`（憑證過期）、`john-dugan.com/hoisting-in-javascript/`（逾時）、`rongli.gitbooks.io` 第 6、7、9 章與 `skyyen999.gitbooks.io`（GitBook 舊版已關，Page Not Found）。連結保留原樣。
- Medium、CodePen、npm、openprocessing 等擋掉自動檢查，沒有判定。
- 盤點說 `20190603_1` 有格式壞掉的連結，實際上原始檔和線上都正常。

## 有疑問的文章
- web-worker 的全形英文字母（Ｗ、Ｐ）已改成半形，原本會讓標題在單字中間斷行。
- 標題疑似錯字，照原樣保留：「JavaScript 陣列處裡方式」（處理）、「Cookie、Session 扮演什麼腳色」（角色）。
- `what-happens-after-url` 有兩處連到還沒搬的文章，暫時保留舊路徑 `/blogs/...`，靠轉址帶到主題頁。
- 圖片多數取自他人網站或課程投影片，能不能使用還沒確認。
- 標籤做了修正：preformance→performance、priciple→principle、React→react、hex→六角學院。
- `.html` 舊網址只處理線上實際用過的 `/blogs/...`；盤點提的 VitePress 格式沒公開過，沒有加轉址。
