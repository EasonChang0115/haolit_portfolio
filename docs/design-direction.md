# 設計方向

> **草案，待 Eason 確認。** 這份只記方向，還沒開始視覺設計。

## 依據的優先順序

1. Eason 確認過的決定。
2. 主要參考：<https://www.studio2point5d.com/>（Eason 指定「大概像這樣」）。
3. 趨勢文章：Eason 提供的 2026 網頁設計趨勢，以及[靜奢風與流體極簡](https://nudot.com.tw/blog/2026-b2b-web-design-trends-quiet-luxury)。後者談 B2B 官網，只取適合個人網站的部分。
4. `frontend-design` skill 的建議。

參考網站只提供氣質。風格要從 Eason 的真實經歷、作品和文章長出來。

## 氣質

靜奢風：大面積留白、有秩序、細節精準，不靠裝飾。

從參考網站取用（依協調者看截圖的觀察）：

- 淺灰底加細微紙張紋理，白色區塊直角、稍微錯位疊放。
- 明體標題、細線、左右不對稱的圖文排列。
- 黑灰為主，加一個重點色。

不照抄：logo、圖片、文案、版面細節都要是 Eason 自己的。

要做得比它好：

- 內文字重和對比達到 WCAG AA。
- 導覽直接顯示「文章／作品／關於」，不全藏進選單。
- 首屏用真實作品或一句話，不用滿版影片。
- 不堆 SEO 關鍵字文字。
- 深色模式另外設計紙感，不只是反白。

## 字體

- 標題用明體。
- 長篇技術內文用明體或黑體，設計計畫時各做一版比較。
- 程式碼用等寬字。
- 層級靠大小、字重、行距建立，不靠外框和色塊。
- 中文明體檔案大：要評估切子集或系統字型，並確認授權。候選與實測結果寫進設計計畫。

## 版面

- 內容優先，結構簡潔，繁體中文閱讀體驗優先。
- Bento Grid 只考慮用在作品或首頁精選，格子大小反映內容輕重。文章列表和內文不用，也不做成一整頁相同的圓角卡片。
- 格線少量點綴，不做成整頁報紙式版面。
- 可用少量手繪或紙張質感。

## 動態與互動

- 以有回饋的微互動為主；換頁可用 View Transitions，不支援的瀏覽器直接換頁。
- 不劫持滾動，不用滾動視差。
- 網站要有一點使用者看得到的互動。設計計畫時從下面擇一當主亮點，其餘保持安靜：
  - a. logo 或首頁標題的筆畫，隨游標或觸控輕微變化。
  - b. 作品像紙張疊放，滑過或點擊時翻開。
  - c. 首頁一個可以動手玩的小型程式示範，取自 Eason 的文章主題。
- 共通要求：手機可用、鍵盤可用、尊重 `prefers-reduced-motion`、不影響閱讀與效能目標。

現有動畫的取捨見 [motion-inventory.md](./motion-inventory.md)。

## 不採用

- 音效、自訂游標、散布式佈局、AI 個人化推薦。
- AI 生成的裝飾圖或人像、圖庫人像。
- 3D／WebGL、全屏影片：第一版不做。Eason 若想要，最多一個有敘事目的的首頁亮點，且不得違反效能目標。

## 驗收目標

- LCP ≤ 2.5 秒、INP ≤ 200 毫秒、CLS ≤ 0.1，行動裝置優先。
- WCAG 2.2 AA，深淺兩種主題都要達標。
- 語意化結構、文章與作者的結構化資料、sitemap、RSS、舊網址轉址（見 [content-inventory.md](./content-inventory.md)）。

## 識別重做

logo（含 favicon、分享圖）、作品封面、文章封面、圖示都重新設計。舊 logo、範本圖片和範本頭像最後全部換掉，**這一步先不刪**。照片只用 Eason 提供的真實照片。

### 現有圖片：這個 repo（`public/`）

| 檔案 | 判斷 | 換成什麼 |
| --- | --- | --- |
| `favicon.ico`（藍色手寫 H） | Eason 自己的（和舊部落格 logo 相同） | 新 logo 的 favicon |
| `images/profile/developer-pic-1.png`（潑墨人像） | 範本圖，沒有使用 | 移除 |
| `images/profile/developer-pic-2.jpeg`（真人自拍，用在 About） | 無法判斷；像是 Eason 自己放的照片，請確認 | Eason 提供的照片 |
| `images/profile/developer-pic-3.png`（人像插畫，用在首頁） | 無法判斷；看起來像生成的插畫 | 真實作品或一句話 |
| `images/projects/*`（6 張） | 範本圖 | 真實作品截圖做的封面 |
| `images/articles/*`（8 張） | 範本圖 | 新的文章封面 |
| `images/circular-text.png`、`images/svgs/CircularText.svg` | 範本圖 | 移除，或依新識別重畫 |
| `images/svgs/` 其餘圖示 | 範本圖示 | 新的一套圖示 |
| `next.svg`、`vercel.svg`、`thirteen.svg` | Next.js 預設檔 | 移除 |
| `dummy.pdf` | 範本檔 | 移除，或換成真的履歷 |

導覽列的「HL」圓形 logo 是程式碼畫的（`src/components/Logo.tsx`），也要換。

### 現有圖片：舊部落格（`new-haolit` 的 `blogs/public/`）

| 檔案 | 判斷 | 換成什麼 |
| --- | --- | --- |
| `logo.png`、`icons/*` | Eason 自己的舊 logo | 新 logo |
| `img/avatar.png`（真人自拍） | 無法判斷；像是 Eason 自己放的照片，請確認 | Eason 提供的照片 |
| `hero.png`（步道上的人物背影） | 無法判斷，請確認拍攝者 | Eason 提供的照片，或不用 |
| `img/jundoo.png`、`patterngo.png`、`onlineclassroomdaily.png`、`homari.png` | 作品截圖或宣傳圖 | 確認可公開後重做封面 |
| `img/kaumeru.png` | 作品截圖，只有 529×282 | 需要更清楚的截圖；網站已關閉，要問 Eason 有沒有存檔 |
| SWise 作品圖 | 直接連到 swise.tw，不在 repo | 取得可用的截圖並存進 repo |
| `article.jpg`、`maxresdefault.jpg` | 無法判斷，看起來是網路圖片 | 新的文章封面 |
| `20190514_1.png` | 無法判斷，簡報樣式封面 | 新的文章封面 |

文章內文的圖片見 [content-inventory.md](./content-inventory.md)。

## 視覺設計階段怎麼做

1. 使用專案內的 `frontend-design` skill。
2. 先出設計計畫：4–6 個色票、字體、版面草圖、獨特之處。
3. **給 Eason 看過並同意，才寫程式。**
4. 避開 skill 列出的常見 AI 風格：奶油底配高對比襯線與陶土色、近黑底配單一亮色、報紙式細線版面、相同圓角卡片、全大寫小標。這個方向也用襯線和細線，設計計畫要說明如何和它們區隔。
5. 大膽只用在一個地方，其餘保持安靜。
