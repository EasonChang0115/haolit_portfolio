# 進度（2026-12-26 暫停：等 Figma 頁面設計定案）

## 已完成
- 31 篇已轉到 `content/articles/`，79 處圖片（77 個檔案）下載到 `public/images/posts/`，都有替代文字；沒有抓不到的圖。逐篇比對過原文差異，圖片逐張看過。還沒在畫面上逐篇看過。
- `src/lib/`：Markdown 呈現（提示框、程式碼上色、行標記、目錄）、frontmatter 檢查、轉址規則、搜尋比對。單元測試 58 個通過。
- `src/data/legacy.json`：67 篇舊網址、分類、標籤的唯一資料來源。轉址規則還沒接到 `next.config.ts`。

## 檢查狀態
- 測試：通過。lint：通過。
- 型別：**失敗**，`src/lib/markdown.ts` 找不到 `hast`、`mdast` 型別（還沒安裝 `@types/hast`、`@types/mdast`）。
- build、正式版逐篇驗收：**沒有跑**。

## 還沒做
- 頁面：文章列表、文章頁、主題、標籤、搜尋（含搜尋索引路由）；取代範本文章頁。
- `next.config.ts` 的 `redirects()`。
- sitemap、RSS、各頁標題與描述、canonical、文章結構化資料、正式網址設定檔。
- About：拿掉「20+ 滿意客戶、50+ 完成專案」。經歷：阿利恩標明前期為兼職；版騰寫明 Eason 是主管、整個架構由 Eason 設計；移除版騰誤連到阿利恩的連結。
- 更新 `docs/content-inventory.md`（網域與線上檢查結果，見下）。
- 頁尾連到拼錯的 hoalit.cc（`Footer.tsx`），版面由另一個分支處理，要確認有改到。

## 分工
全域樣式、layout、導覽、首頁、作品頁、關於頁版面由另一個分支處理。文章系統的樣式放在自己的元件裡（CSS Module 加 CSS 變數），不改全域外觀。

## 線上舊站查核結果（寫盤點時用）
- 正式網址是 haolit.net，不是 haolit.cc。https://haolit.net 會 302 到 https://www.haolit.net。
- 67 篇在線上都打得開。任何路徑（含不存在的頁面、rss.xml、sitemap.xml）都回 200 和首頁 HTML，內容由瀏覽器端載入；所以舊站實際上沒有 RSS 和 sitemap。
- 缺圖和盤點一致：14 篇，全部屬於「更新」。31 篇「保留」沒有缺圖。
- 分享圖（og:image）改用 haolit.net 檢查後，失效從 22 篇降到 14 篇。
- 「保留」文章裡確定失效的外部連結：`www.csie.ntnu.edu.tw/~u91029/Algorithm.html`（404）、`www.isjs.cn/?p=1066`（404）、`twmht.github.io/blog/posts/design-pattern/bridge.html`（404）、`www.dofactory.com/javascript/design-patterns/bridge`（憑證過期）、`john-dugan.com/hoisting-in-javascript/`（逾時）、`rongli.gitbooks.io` 第 6、7、9 章與 `skyyen999.gitbooks.io`（GitBook 舊版已關，Page Not Found）。連結保留原樣。
- Medium、CodePen、npm、openprocessing 等擋掉自動檢查，沒有判定。
- 盤點說 `20190603_1` 有格式壞掉的連結，實際上原始檔和線上都正常。

## 有疑問的文章
- 標題疑似錯字，照原樣保留：「JavaScript 陣列處裡方式」（處理）、「Cookie、Session 扮演什麼腳色」（角色）。
- `what-happens-after-url` 有兩處連到還沒搬的文章，暫時保留舊路徑 `/blogs/...`，靠轉址帶到主題頁。
- 圖片多數取自他人網站或課程投影片，能不能使用還沒確認。
- 標籤做了修正：preformance→performance、priciple→principle、React→react、hex→六角學院。
- `.html` 舊網址只處理線上實際用過的 `/blogs/...`；盤點提的 VitePress 格式沒公開過，沒有加轉址。
