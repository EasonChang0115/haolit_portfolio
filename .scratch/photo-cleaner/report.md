# Photo Cleaner 文章與作品交付

日期：2026-12-30。分支：`EasonChang0115/haolit-photo-cleaner`。只做本機 commit，不 push、不合併 master；最終 commit hash 由 worker_done 回報。

## 完成內容

- `/articles/photo-similarity-and-blur`：完整技術文，內文約 5,262 個中文字，不含 frontmatter 與程式碼。從逐像素比較、aHash/dHash/pHash、DCT、中位數、漢明距離、門檻、候選與分群，講到 Laplacian、曝光、誤判與手機資源控制。
- 11 張原創 SVG 位於 `public/images/posts/photo-similarity-and-blur/`，對比清楚，未使用私人相簿照片。`scripts/photo-analysis-figures.mjs` 可重建。
- `public/examples/photo-analysis.mjs` 可下載後直接以 Node 執行；`scripts/verify-photo-article.mjs` 執行文章 5 段 JS，核對 7 筆輸出及 4 組合成影像分數。
- `/projects/photo-cleaner`：新增糰糰整理作品，專屬奶茶／蜜桃／青藍粒子配色、三張山景照片形狀與「收成一組／重新攤開」互動，支援既有 WebGL／減少動態靜態圖機制。
- 文章與作品雙向連結；新增影像處理標籤；沿用資料驅動的 sitemap、llms、RSS、搜尋索引、文章 Markdown、OG 與 JSON-LD。
- 依 Eason 最新要求，作品列表封面使用實際 App 圖與吉祥物：商店「滑動整理」「相似照片」公開畫面，以及原始 `assets/mascot/hello.png`，以 CSS 版面並排，沒有改畫或變造產品介面。作品頁也顯示同一組圖片。

主要檔案為 `content/articles/photo-similarity-and-blur.md`、`src/data/works.ts`、`src/lib/{shapes,tags}.ts`、`src/styles/globals.css`、`src/app/projects/page.tsx`、`src/components/works/{AppCover,parts}.tsx`、`src/components/works/pages/index.tsx`、`src/components/works/demos/PhotoCleanerDemo.tsx`、`tests/visual.test.ts`、兩支 `scripts/*photo*.mjs`，以及 `public/examples/`、`public/images/posts/photo-similarity-and-blur/`、`public/images/works/photo-cleaner/`、`public/images/art/photo-cleaner*.svg`。任務追蹤與本報告位於 `.scratch/photo-cleaner/`。

封面兩張 WebP 來源為商店的 `zh-Hant-1.png`、`zh-Hant-2.png` 公開截圖，取 Apple CDN 的 600px 版本，原圖尺寸 600×1304；吉祥物為原 repo 480×480 PNG 的直接副本。商品封面是網頁版面組合，不聲稱是 App 裡原本存在的一個畫面。

## 事實與來源判斷

研究基準為本機 photo-cleaner 的 `671bc9c`（2026-12-26）。最早提交為 2026-03-31；作者名稱包括 EasonChang、Eason、eason.ec.chang 與 Orca，因此公開角色保守寫「專案開發（Eason）」，不直接宣稱設計／開發皆由一人完成。

README 的「準備上架」已過時。Eason 直接確認已上架後，以 Apple lookup 的 bundle ID `com.tidyhamster.app` 查得「糰糰整理」、版本 1.0、2026-12-29 發布；並用 Orca 實際打開 [App Store](https://apps.apple.com/tw/app/id6852084271) 核對名稱、公開畫面與產品敘述。

技術判斷以 `src/services/imageProcessing.ts`、`nativePhotoEngine.ts`、`aiService.ts`、`scanControl.ts`、`photoRequestBudget.ts`、`pngDecode.ts`、`modules/photo-intel/ios/PhotoIntelModule.swift` 為準：

- 共用層為 React Native、Expo、TypeScript、Expo Router、Zustand、SQLite；第一版 iPhone。保留 Android 程式與指令不代表 Android 已正式發布。
- pHash：256 長邊灰階分析圖，區域平均到 32×32，DCT 取左上 8×8，63 個非 DC 係數算中位數，64 格包含 DC 轉位元；候選距離嚴格 `< 10`。
- iOS Vision 使用 revision 2 特徵，原生確認須同時過 pHash、長寬比、Vision `≤ 0.4`，並做貪婪完整連結檢查，每組最多 10 張；無原生能力的 fallback 不宣稱具備 Vision。
- 模糊用 3×3 分區最大 Laplacian 變異數，256 分析圖 `< 100` 且曝光 `ok` 才標記；暗／亮／平坦條件分別為平均 `< 25`／`> 235`／P98−P2 `< 24`。
- 讀縮圖、最多兩個原生照片請求、溫度與電力降速、背景暫停、特徵每塊 64 張且重疊 20 張。PhotoKit 禁止網路下載原始檔，拿不到本機預覽則跳過；未宣稱訂閱也完全離線。

自製 256×256 山景、反覆 7×7 box blur 的結果：685.22、3.86、0.94、0.52，與原圖 pHash 距離皆 0。除跑教學程式，也把原 repo 對應函式只讀載入記憶體核對；四組 pHash 均為 `f2961e69c93d6186`，分數誤差小於 1e-6。沒有把這組數字寫成真實手機準確率或效能。

已實際開啟外部技術來源：[pHash Design](https://www.phash.org/docs/design.html)、[OpenCV Laplace Operator](https://docs.opencv.org/4.x/d5/db5/tutorial_laplace_operator.html)、[Apple Feature Print](https://developer.apple.com/documentation/vision/analyzing-image-similarity-with-feature-print)（含官方 Markdown 版）。

寫作前讀取原始 new-haolit 四篇技術文：2024/01/29 演算法比較、2020/02/20 演算法與氣泡排序、2024/01/30 OpenAI 客服、2021/06/06 Docker 基本指令。沒有替 Eason 編造開發經驗、成效數字或上架過程。

## 驗證

- `pnpm test`：10 個測試檔、222 項通過。
- `pnpm typecheck`、`pnpm lint`、`pnpm build` 通過；lint 最終無 warning。
- `node scripts/verify-photo-article.mjs` 通過；`node public/examples/photo-analysis.mjs` 實際印出四列數值。
- 原創 SVG 所有文字以瀏覽器 `getBBox()` 檢查，無文字超出畫布；11 張圖片皆正常載入。
- Orca 實際檢查文章、作品列表、作品頁：1440×1000 桌機與 390×844 觸控模式、深淺色；頁面無水平溢出，程式區塊可橫向捲動到右端。
- 桌機與手機實際點擊粒子按鈕，狀態與形狀均切換，兩個 WebGL canvas 正常；另留互動前後 viewport 截圖。完整頁截圖中的離開視窗粒子可能因既有引擎省電停止繪製，互動請看 viewport 截圖。
- sitemap、llms、search-index、新標籤、文章 `.md` 皆實際 HTTP 200 並包含新內容。
- photo-cleaner 原 repo `git status --porcelain` 前後皆空，未寫檔、未安裝、未 commit。

## 截圖

截圖存本機 `./screenshots/`，不進 Git；PNG 不依賴 Orca 暫存到期時間。

- 最新列表封面：`projects-app-mascot-desktop.png`、`projects-app-mascot-mobile.png`。
- 完整頁：`article-desktop-{dark,light}.png`、`article-mobile-{dark,light}.png`、`projects-desktop-{dark,light}.png`、`projects-mobile-{dark,light}.png`、`project-desktop-{dark,light}.png`、`project-mobile-{dark,light}.png`。
- 互動證據：`project-demo-before-desktop.png`、`project-demo-after-desktop.png`、`project-demo-after-mobile.png`。
- 細部：`article-ahash-desktop.png`、`article-ahash-mobile.png`、`article-code-scroll-mobile.png`、`article-experiment-mobile.png`。
- `projects-app-mascot-*` 為最後封面版本；早期 `projects-*-viewport.png` 是流程圖版本的工作記錄。

## 未執行與 Eason 待確認

沒有在原 repo 建置 App。iOS 原生目錄沒有 Pods／可用已建置 App；以 `/private/tmp/haolit-photo-cleaner-preview` 的隔離副本嘗試 Expo web，實際打包因缺少 `@react-native-community/datetimepicker` 失敗，因此沒有聲稱取得本機運行截圖。後改用正式商店公開圖片，這和本機擷取有明確區分。

未跑 Android、iOS 實機／模擬器功能測試、整個 App 的測試、真實相簿準確率／耗電／效能量測；未 push，未啟動遠端 CI。

仍請 Eason 確認設計與開發分工、是否可升級文案為「個人專案，Eason 設計與開發」。目前公開的是通用演算法與程式中能驗證的門檻，若不希望公開 Vision 0.4、pHash 10 等實作參數，可在發布網站前調整文章；沒有加入金鑰、內部網址或大段私人原始碼。上架狀態與正式連結已確認，不再列為待確認。

## 後續：官方網站

Eason 提供 https://tidyhamster.haolit.net/zh-hant/index.html 後，接續協調者的 `76586ba` 補上作品官網欄位、作品頁「官方網站／App Store 下載」雙入口、文章開頭連結及 CreativeWork 的官網網址，保留協調者調整後的文章口吻。已用 Orca 實際開啟官網並核對產品；222 項測試、typecheck、lint、build、文章程式驗證全部通過，HTTP 核對兩個入口與 JSON-LD，桌機／手機連結區塊截圖為 `screenshots/official-links-{desktop,mobile}.png`。不 push，由協調者檢查後發布；追蹤見 `issues/02-official-website.md`。
