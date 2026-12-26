# 文章盤點

盤點日期：2026-12-26。來源：`EasonChang0115/new-haolit` 的 `blogs/`（commit `3de983e`，只讀）。這一步沒有搬文章，也沒有改寫內容。

## 摘要

| 建議 | 篇數 | 意思 |
| --- | --- | --- |
| 保留 | 31 | 內容可直接搬，只做格式轉換和修連結 |
| 更新 | 30 | 值得留，但有過時內容、缺圖或資料缺漏，要修過 |
| 下架 | 6 | 建議不搬到新站；原始檔仍留在舊 repo |

- 共 67 篇，2019-05 到 2024-02。`index.md`、`about.md`、`api-examples.md` 不是文章，不計入。
- **haolit.cc 網域已無註冊紀錄**（whois 顯示 No match），舊站目前打不開；頁尾連到的 hoalit.cc（拼法不同）也一樣。
- 建議依據是標題結構、程式碼關鍵字、圖片與連結檢查，沒有逐句校對技術內容。最後由 Eason 決定。

## 分類與標籤

- 分類：FrontEnd 32、Other 20、BackEnd 7、DesignPattern 6、Algorithm 2。
- 標籤：javascript 43、css 9、priciple 6、software 6、vue 5、hex 5、node 4、React 4、preformance 4、performance 4、security 4、Docker 3、bootstrap5 3、algorithm 2、lerna 2、react 2、p5.js 2、cookie 1、session 1、nuxt 1、Vue 1、SEO 1、http 1、cache 1、OpenAI 1、webpack 1。
- 要整理的地方：
  - `preformance`／`performance`、`priciple`（principle）是拼字問題；`Vue`／`vue`、`React`／`react` 大小寫不一。
  - 20 篇歸在 Other，其中資安、效能、Bootstrap、p5.js 各自成群，適合獨立分類。
  - `hex` 指六角學院課程，讀者看不懂。
  - 「React useCallback…」一篇標成 `css`，應是誤植。
- 日期和檔名不一致：`20190523_1`（寫 2019-05-13）、`20200323_1`（寫 2019-03-23）、`20210511_1`（寫 2021-05-12）、`20210530_1`（寫 2021-05-31）。

## VitePress 專屬語法

以下數字是使用該語法的文章篇數。

| 語法 | 篇數 | 搬家時的處理 |
| --- | --- | --- |
| `<!-- more -->` 摘要分隔 | 67 | MDX 不接受 HTML 註解，改用 frontmatter 的 description |
| `::: tip／warning／info` 提示框 | 32 | 改成提示框元件，或用 remark 外掛轉換 |
| 程式碼區塊的行標記（如 `js{1,3}`） | 2 | 語法高亮工具要支援 |
| iframe 內嵌（CodePen、JSFiddle、影片） | 10 | 延遲載入，並檢查屬性寫法 |
| 內文 HTML 標籤（不含 iframe） | 27 | `<br>`、`style="…"` 在 MDX 會出錯 |
| 內文有單獨的大括號 | 6 | MDX 會當成程式碼 |
| 內文自己又寫一個 H1 | 15 | 和頁面標題重複，要拿掉或降級 |

因為多數文章只是一般 Markdown，建議用 Markdown 解析（`.md`），需要互動元件的文章才用 MDX，可避開大部分轉換問題。

## 圖片與連結

- 內文圖片共 207 張，**沒有一張存在 repo 裡**；178 張放在 Imgur，其餘直接連到別人的網站。建議保留的文章都把圖下載進新 repo，別人的圖要確認能否使用，或重畫。
- 內文缺圖：14 篇。分享圖（og:image）失效：22 篇。
- 有確定失效連結：25 篇（含指向 haolit.cc 的站內連結）。
- 另有 51 個網址擋掉自動檢查（如 Medium、CodePen、npm）或暫時無回應，沒有判定為失效，需要用瀏覽器看。
- 五張 Imgur 圖的網址尾端多了 `https://`（20190514_1、20190516_1、20190518_1），目前還能顯示，搬家時要修。
- `20190514_1` 連到不存在的 `/articles/javascript/20190518_1.html`；`20210707_1`、`20220125_1`、`20190603_1` 各有一個格式壞掉的連結。

## 網址與轉址

| 時期 | 網址格式 | 證據 |
| --- | --- | --- |
| 舊站（VuePress，曾公開） | `https://www.haolit.cc/blogs/<分類>/<年>/<檔名>.html` | 文章的 og:url 與站內連結 |
| VitePress 版 | `/<分類>/<年>/<檔名>.html` | `srcDir: "blogs"`，沒有開 cleanUrls；沒找到曾公開的證據 |
| 新站（提案） | `/articles/<slug>` | 下表的 slug，待確認 |

- 兩種舊格式都用永久轉址指到新網址，寫在 `next.config.ts` 的 `redirects()`。Next.js 的 `permanent: true` 回應 308，搜尋引擎視同 301。
- 下架文章轉到最相關的文章；沒有合適對象就回 404，不要全部導到首頁。
- 轉址要生效，必須先拿回 haolit.cc 並指到新站。拿不回來，舊連結就救不回來。
- 下列文章的 og:url 和實際路徑不同，也一併轉址：
  - `/blogs/frontEnd/2019/20190603.html` → `/articles/js-creating-objects`
  - `/blogs/frontEnd/2021/20210701.html` → `/articles/react-hooks-vs-class`
  - `/blogs/frontEnd/2021/20210707.html` → `/articles/react-reselect`
  - `/blogs/frontEnd/2021/20210726.html` → `/articles/react-virtual-dom`
  - `/blogs/frontEnd/2021/20210826.html` → `/articles/react-synthetic-event`
  - `/blogs/frontEnd/2021/20211022_1.html` → `/articles/optimize-critical-rendering-path`
  - `/other/theF2E/2021/20210520_2.html` → `/articles/bootstrap5-grid`

## 逐篇清單

「舊路徑」前面加 `/blogs` 就是舊站網址，結尾加 `.html`。語法欄不列每篇都有的 `<!-- more -->`。

### frontEnd

| 建議 | 標題 | 日期 | 分類／標籤 | 理由 | 特殊語法 | 缺圖／壞連結 | 舊路徑 → 新 slug |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 保留 | JavaScript 執行環境與詞彙環境 | 2019-05-14 | FrontEnd／javascript | JavaScript 核心觀念；只需修一個站內壞連結 | :::×3、HTML 標籤×1、大括號×1 | 分享圖失效、壞連結 1 | `/frontEnd/2019/20190514_1` → `js-execution-context` |
| 保留 | JavaScript 型別與運算子 | 2019-05-14 | FrontEnd／javascript | JavaScript 核心觀念，不會過時 | — | 分享圖失效 | `/frontEnd/2019/20190514_2` → `js-types-and-operators` |
| 保留 | JavaScript 物件與函數 | 2019-05-14 | FrontEnd／javascript | JavaScript 核心觀念，不會過時 | :::×5、HTML 標籤×1、大括號×1 | 分享圖失效 | `/frontEnd/2019/20190514_3` → `js-objects-and-functions` |
| 更新 | Css scroll 滾動邊界問題 | 2019-05-14 | FrontEnd／css、javascript | 有一個空連結和一個失效參考，範例要補上 | — | 分享圖失效、壞連結 1 | `/frontEnd/2019/20190514_4` → `css-scroll-boundary` |
| 保留 | JavaScript 傳值與傳址、函數參數 | 2019-05-16 | FrontEnd／javascript | JavaScript 核心觀念，不會過時 | :::×1、HTML 標籤×1 | 分享圖失效 | `/frontEnd/2019/20190516_1` → `js-by-value-by-reference` |
| 保留 | JavaScript 函數重載、IIFE與Closure | 2019-05-18 | FrontEnd／javascript | JavaScript 核心觀念，也被其他文章引用 | :::×3、HTML 標籤×4、大括號×1 | 分享圖失效 | `/frontEnd/2019/20190518_1` → `js-iife-and-closure` |
| 保留 | JavaScript 函數的 this | 2019-05-20 | FrontEnd／javascript | JavaScript 核心觀念，不會過時 | :::×2、HTML 標籤×3 | 分享圖失效 | `/frontEnd/2019/20190520_1` → `js-this` |
| 下架 | VuePress 基本建置流程 | 2019-05-13 | FrontEnd／javascript、vue | 教的是 VuePress 1.x 未正式版，工具已換代，自己的站也不再用 | :::×2 | 分享圖失效、壞連結 1 | `/frontEnd/2019/20190523_1` → `vuepress-setup` |
| 保留 | JavaScript Functional Programming | 2019-05-24 | FrontEnd／javascript | 觀念文章，不會過時 | :::×1 | 分享圖失效 | `/frontEnd/2019/20190524_1` → `js-functional-programming` |
| 更新 | JavaScript 原型鍊與繼承 | 2019-05-27 | FrontEnd／javascript | 內容好，但缺一張原型鏈圖，要補圖 | :::×6、HTML 標籤×1、行標記{n}×2、大括號×2 | 缺圖 1、分享圖失效、壞連結 1 | `/frontEnd/2019/20190527_1` → `js-prototype-inheritance` |
| 保留 | JavaScript 建立物件的方式 | 2019-06-03 | FrontEnd／javascript | 觀念仍正確；只需修一個格式錯誤的連結 | :::×3、行標記{n}×2 | 分享圖失效、壞連結 1 | `/frontEnd/2019/20190603_1` → `js-creating-objects` |
| 保留 | 趁機會來了解 ＷebWorker 吧 | 2019-06-09 | FrontEnd／javascript | API 沒變，也被 HTTP 快取那篇引用 | :::×1 | — | `/frontEnd/2019/20190609_1` → `web-worker` |
| 更新 | 實現 Vue 雙向綁定(MVVM) | 2019-06-21 | FrontEnd／javascript、vue | 講的是 Vue 2 做法，要註明 Vue 3 已改用 Proxy | :::×3 | — | `/frontEnd/2019/20190621_1` → `vue-two-way-binding` |
| 保留 | JavaScript CallBack | 2019-07-24 | FrontEnd／javascript | 觀念仍正確，是 Promise 那篇的前篇 | :::×2 | 壞連結 1 | `/frontEnd/2019/20190724_1` → `js-callback` |
| 保留 | JavaScript 陣列處裡方式 | 2019-07-31 | FrontEnd／javascript | 常用方法整理仍適用；標題「處裡」是錯字 | :::×1、HTML 標籤×2 | — | `/frontEnd/2019/20190731_1` → `js-array-methods` |
| 下架 | Nuxt.js 部署在 Docker 的步驟與大坑 | 2019-08-08 | FrontEnd／nuxt、vue | 用 Node 10 和舊版 Nuxt，照做會踩到停止維護的版本 | H1×1 | 分享圖失效、壞連結 1 | `/frontEnd/2019/20190808_1` → `nuxt-docker-deploy` |
| 更新 | Javascript Promise | 2020-01-30 | FrontEnd／javascript | 內容好，但 Promise 流程圖已失效，要補圖 | :::×2、HTML 標籤×5 | 缺圖 1 | `/frontEnd/2020/20200130_1` → `js-promise` |
| 更新 | Javascript Event Loop | 2019-03-23 | FrontEnd／javascript | 缺摘要，日期和檔名差一年，要先確認 | :::×3、iframe×1、HTML 標籤×1 | — | `/frontEnd/2020/20200323_1` → `js-event-loop` |
| 下架 | Lerna 套件管理工具 | 2021-01-06 | FrontEnd／lerna、javascript | 主要教 lerna bootstrap／add，這些指令新版已移除 | — | — | `/frontEnd/2021/20210106_1` → `lerna-packages` |
| 下架 | Lerna 的 commit 提交規範 | 2021-01-08 | FrontEnd／lerna、javascript | husky 設定是舊版寫法，又依附上一篇 Lerna | — | 壞連結 1 | `/frontEnd/2021/20210108_1` → `lerna-commit-convention` |
| 更新 | 使用 Vue-cli 4 / Vue 3 開發 i18n 國際化多國語言 | 2021-06-25 | FrontEnd／javascript、Vue | 安裝指令的 @next 是過渡期寫法，要更新 | 大括號×1 | — | `/frontEnd/2021/20210625_1` → `vue3-i18n` |
| 更新 | React - Function(Hooks) 與 Class Component | 2021-07-01 | FrontEnd／javascript、React | 仍有參考價值，但要更新失效連結和 Hooks 建議寫法 | :::×1、iframe×2 | 壞連結 1 | `/frontEnd/2021/20210701_1` → `react-hooks-vs-class` |
| 更新 | React - 使用 Reselect 優化 React-Redux | 2021-07-07 | FrontEnd／javascript、React | 連結格式壞掉，也要補 Redux Toolkit 的現況 | :::×3、HTML 標籤×1 | 壞連結 1 | `/frontEnd/2021/20210707_1` → `react-reselect` |
| 保留 | React - 虛擬 Dom 與 Dom Diff | 2021-07-26 | FrontEnd／javascript、React | 自己動手寫 Virtual DOM，觀念與實作都有價值 | :::×1、iframe×1 | — | `/frontEnd/2021/20210726_1` → `react-virtual-dom` |
| 更新 | React - syntheticEvent 合成事件 | 2021-08-26 | FrontEnd／javascript、React | 以 React 17 原始碼解說，四個參考連結失效 | — | 壞連結 4 | `/frontEnd/2021/20210826_1` → `react-synthetic-event` |
| 更新 | Tailwind、Bootstrap 5 的區別 | 2021-09-30 | Other／css | 兩個工具都已改版，封面圖也失效 | — | 缺圖 1、分享圖失效、壞連結 1 | `/frontEnd/2021/20210930_1` → `tailwind-vs-bootstrap` |
| 更新 | 關鍵渲染路徑 | 2021-10-31 | Other／preformance | 主力文章，但三張關鍵說明圖失效，要重畫 | HTML 標籤×1 | 缺圖 3、壞連結 1 | `/frontEnd/2021/20211031_1` → `critical-rendering-path` |
| 更新 | 優化關鍵渲染路徑 | 2021-11-22 | Other／preformance | 上一篇的續篇，缺一張說明圖 | — | 缺圖 1 | `/frontEnd/2021/20211122_1` → `optimize-critical-rendering-path` |
| 更新 | 讓你網站被看見 - 前端 SEO | 2022-01-25 | Other／preformance、SEO | 缺圖、三個參考失效，SEO 建議要對照現況 | H1×1 | 缺圖 1、壞連結 3 | `/frontEnd/2022/20220125_1` → `frontend-seo` |
| 保留 | Javascript 的類型標註工具 JSDoc | 2022-04-18 | Other／javascript | JSDoc 寫法仍通用 | :::×1、H1×1 | — | `/frontEnd/2022/20220418_1` → `jsdoc` |
| 更新 | 略懂非懂的 HTTP 快取 | 2023-01-06 | Other／http、cache | Push Cache 那段已過時（Chrome 已移除 Server Push） | :::×4、HTML 標籤×1、H1×1 | 壞連結 1 | `/frontEnd/2023/20230106_1` → `http-cache` |
| 保留 | 輸入網址後，瀏覽器經歷了什麼？ | 2023-01-15 | Other／preformance | 完整的觀念文章；站內連結搬家時一起修 | H1×1 | 壞連結 3 | `/frontEnd/2023/20230115_1` → `what-happens-after-url` |
| 保留 | 為什麼要變成非同步的組件？ | 2023-08-10 | Other／performance | 有實務應用與缺點分析，仍適用 | H1×1 | — | `/frontEnd/2023/20230810_1` → `async-components` |
| 更新 | 5 個 CSS 需要知道的功能 | 2023-09-10 | FrontEnd／css | 內容可用，但封面圖失效，瀏覽器支援度要更新 | HTML 標籤×2、H1×1 | 缺圖 1、分享圖失效 | `/frontEnd/2023/20230910_1` → `five-css-features` |
| 更新 | HTML Popover API | 2023-09-18 | FrontEnd／css | 當時是新功能，現在要更新支援度 | iframe×1、HTML 標籤×5、H1×1 | — | `/frontEnd/2023/20230918_1` → `html-popover-api` |
| 更新 | 未來的 CSS：Anchor Position | 2023-09-21 | FrontEnd／css | 寫的是實驗階段語法，部分已改名，封面圖也失效 | iframe×1、HTML 標籤×3、H1×1 | 缺圖 1、分享圖失效、壞連結 1 | `/frontEnd/2023/20230921_1` → `css-anchor-position` |
| 更新 | React useCallback, useMemo, React.memo 的使用時機 | 2023-09-22 | FrontEnd／css、react、performance | 要補 React Compiler 的影響；css 標籤是誤植 | iframe×1、HTML 標籤×3、H1×1 | — | `/frontEnd/2023/20230922_1` → `react-memo-usage` |
| 保留 | 你以為 Javascript 不會出現 Memory leaks 嗎？ | 2023-09-30 | FrontEnd／performance | 有自己遇到的真實案例，是代表作候選 | HTML 標籤×1、H1×1、大括號×1 | — | `/frontEnd/2023/20230930_1` → `js-memory-leaks` |
| 更新 | 來用 OpenAI 打造企業的客服聊天機器人 | 2024-01-30 | FrontEnd／OpenAI | 最貼近現在工作，但 LangChain 寫法已換代 | H1×1 | — | `/frontEnd/2024/20240130_1` → `openai-customer-service-bot` |
| 保留 | React useEffect dependencies 的觀念糾正 | 2024-02-23 | FrontEnd／react、performance、javascript | 最新一篇，觀念清楚，是代表作候選 | iframe×1、HTML 標籤×3、H1×1 | — | `/frontEnd/2024/20240223_1` → `react-useeffect-dependencies` |

### backEnd

| 建議 | 標題 | 日期 | 分類／標籤 | 理由 | 特殊語法 | 缺圖／壞連結 | 舊路徑 → 新 slug |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 更新 | V8、Node.js 介紹、安裝 | 2019-12-10 | BackEnd／javascript、node | 2019 年的安裝步驟要改成現在的 LTS 做法 | — | — | `/backEnd/2019/20191210_1` → `nodejs-intro` |
| 更新 | Node.js 模組原理 | 2019-12-13 | BackEnd／javascript、node | 要補上 Node.js 現在原生支援 ES Module 的說明 | :::×4 | — | `/backEnd/2019/20191213_1` → `nodejs-modules` |
| 更新 | 用 Node.js 建立一個基礎的 Ｈttp 伺服器 | 2019-12-23 | BackEnd／node、javascript | 用了已不建議使用的 url.parse，要改成 URL 物件 | :::×2 | — | `/backEnd/2019/20191223_1` → `nodejs-http-server` |
| 保留 | Cookie、Session 扮演什麼腳色 | 2020-03-17 | BackEnd／cookie、session、node | 觀念仍正確，適合和資安系列互相連結 | HTML 標籤×1 | — | `/backEnd/2020/20200317_1` → `cookie-and-session` |
| 保留 | Docker 介紹 | 2021-04-25 | BackEnd／Docker | 講的是容器觀念，沒有綁特定版本 | HTML 標籤×3 | — | `/backEnd/2021/20210425_1` → `docker-intro` |
| 保留 | Docker 基本概念與指令 | 2021-06-06 | BackEnd／Docker | 基本指令仍通用 | — | — | `/backEnd/2021/20210606_1` → `docker-basic-commands` |
| 保留 | Dockerfile 指令與原理 | 2021-06-06 | BackEnd／Docker | 指令說明仍通用 | HTML 標籤×2 | — | `/backEnd/2021/20210606_2` → `dockerfile-instructions` |

### algorithm

| 建議 | 標題 | 日期 | 分類／標籤 | 理由 | 特殊語法 | 缺圖／壞連結 | 舊路徑 → 新 slug |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 保留 | 演算法與氣泡排序法 | 2020-02-20 | Algorithm／algorithm、javascript | 基礎觀念不會過時，圖也都在 | :::×1、H1×1 | 壞連結 1 | `/algorithm/2020/20200220_1` → `bubble-sort-and-complexity` |
| 保留 | KMP（Knuth-Morris-Pratt）、BM（Boyer-Moore）和 Aho-Corasick algorithm 比較 | 2024-01-29 | Algorithm／algorithm、javascript | 自己實測三種演算法，是少見的原創內容 | H1×1 | — | `/algorithm/2024/20240129_1` → `string-search-kmp-bm-aho-corasick` |

### other

| 建議 | 標題 | 日期 | 分類／標籤 | 理由 | 特殊語法 | 缺圖／壞連結 | 舊路徑 → 新 slug |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 下架 | TheF2E Week1 番茄鐘 | 2019-07-16 | Other／javascript、vue、hex | 作品和原始碼連結都失效，讀者看不到成果 | — | 壞連結 3 | `/other/2019/20190716_1` → `thef2e-pomodoro` |
| 更新 | TheF2E Week2 新接龍 | 2019-07-22 | Other／javascript、vue、hex | 作品在 GitHub Pages 還能玩，只要改作品連結 | iframe×1 | 壞連結 2 | `/other/2019/20190722_1` → `thef2e-freecell` |
| 保留 | 物件導向設計基本原則 S.O.L.I.D | 2021-04-27 | DesignPattern／priciple、software | 設計原則不會過時，是設計模式系列的開頭 | :::×5、HTML 標籤×2 | 分享圖失效 | `/other/2021/20210427_1` → `solid-principles` |
| 下架 | Bootstrap 5 與 RWD | 2021-05-12 | Other／javascript、hex、css、bootstrap5 | 課程第一週作業筆記，範例程式碼連結已失效 | :::×1 | 壞連結 1 | `/other/2021/20210511_1` → `bootstrap5-rwd` |
| 保留 | Design Pattern ＆ Facade | 2021-05-14 | DesignPattern／priciple、software、javascript | 設計模式系列，不會過時 | :::×1、HTML 標籤×1 | 壞連結 1 | `/other/2021/20210514_1` → `design-pattern-facade` |
| 保留 | Design Pattern - Adapter | 2021-05-15 | DesignPattern／priciple、software、javascript | 設計模式系列，不會過時 | HTML 標籤×1 | — | `/other/2021/20210515_1` → `design-pattern-adapter` |
| 保留 | Design Pattern - Strategy | 2021-05-20 | DesignPattern／priciple、software、javascript | 設計模式系列，不會過時 | :::×1、HTML 標籤×1 | — | `/other/2021/20210520_1` → `design-pattern-strategy` |
| 保留 | Bootstrap 5 格線系統與通用類別 | 2021-05-20 | Other／javascript、hex、css、bootstrap5 | 格線觀念仍適用 | — | — | `/other/2021/20210520_2` → `bootstrap5-grid` |
| 保留 | Design Pattern - Bridge | 2021-05-25 | DesignPattern／priciple、software、javascript | 設計模式系列；兩個參考連結要換 | :::×2、HTML 標籤×1 | 壞連結 2 | `/other/2021/20210525_1` → `design-pattern-bridge` |
| 更新 | Bootstrap 5 如何客製化自己的樣式 | 2021-05-31 | Other／javascript、hex、css、bootstrap5 | Sass 的 @import 已被淘汰，寫法要更新 | :::×1 | — | `/other/2021/20210530_1` → `bootstrap5-customize` |
| 更新 | 我的第一個 P5.js 入門 | 2021-06-05 | Other／javascript、p5.js | 有自己的作品，但封面圖失效 | iframe×1 | 缺圖 1、分享圖失效、壞連結 1 | `/other/2021/20210605_1` → `p5js-intro` |
| 更新 | P5.js 常用繪圖工具 | 2021-06-07 | Other／javascript、p5.js | 有自己的作品，但封面圖失效 | iframe×1 | 缺圖 1、分享圖失效 | `/other/2021/20210607_1` → `p5js-drawing-tools` |
| 保留 | Design Pattern - Factory & Abstract Factory | 2021-06-12 | DesignPattern／priciple、software、javascript | 設計模式系列，不會過時 | :::×1、HTML 標籤×1 | — | `/other/2021/20210612_1` → `design-pattern-factory` |
| 更新 | CSRF Cross-site request forgery | 2021-09-03 | Other／security | 內容完整，但封面圖失效，SameSite 預設行為要補 | — | 缺圖 1、分享圖失效 | `/other/2021/20210903_1` → `csrf` |
| 更新 | SSRF Server-Side Request Forgery | 2021-09-05 | Other／security | 內容可用，但封面圖失效 | — | 缺圖 1、分享圖失效 | `/other/2021/20210905_1` → `ssrf` |
| 更新 | 用 Header 來讓網站更安全 | 2021-09-06 | Other／security | X-XSS-Protection 已被瀏覽器淘汰，不該再建議設定 | :::×1 | 缺圖 1、分享圖失效、壞連結 1 | `/other/2021/20210906_1` → `security-headers` |
| 更新 | XSS Cross Site Scripting | 2021-09-08 | Other／security | 內容完整，但封面圖失效 | — | 缺圖 1、分享圖失效 | `/other/2021/20210908_1` → `xss` |
| 保留 | Webpack 5 簡單的配置初探 | 2021-10-08 | Other／webpack | 仍是 Webpack 5，當作設定筆記可用 | :::×2 | — | `/other/2021/20211008_1` → `webpack5-config` |

## 失效項目明細

- **演算法與氣泡排序法**
  - 連結：<http://www.csie.ntnu.edu.tw/~u91029/Algorithm.html#2>
- **JavaScript 執行環境與詞彙環境**
  - 連結：<https://john-dugan.com/hoisting-in-javascript/>
- **Css scroll 滾動邊界問題**
  - 連結：<https://>
- **VuePress 基本建置流程**
  - 連結：<https://vuepress.vuejs.org/zh/config/#%E5%9F%BA%E6%9C%AC%E9%85%8D%E7%BD%AE>
- **JavaScript 原型鍊與繼承**
  - 圖片：<https://mdn.mozillademos.org/files/13891/MDN-Graphics-person-person-object-2.png>
  - 連結：<https://developer.mozilla.org/zh-TW/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperties>
- **JavaScript 建立物件的方式**
  - 連結：<https://cythilya.github.io/2018/10/28/es6-class/](https://cythilya.github.io/2018/10/28/es6-class/>
- **JavaScript CallBack**
  - 連結：<http://www.isjs.cn/?p=1066>
- **Nuxt.js 部署在 Docker 的步驟與大坑**
  - 連結：<https://jonathanmh.com/deploying-a-nuxt-js-app-with-Docker/>
- **Javascript Promise**
  - 圖片：<https://cdn.rawgit.com/Vectaio/a76330b025baf9bcdf07cb46e5a9ef9e/raw/26c4213a93dee1c39611dcd0ec12625811b20a26/js-promise.svg>
- **Lerna 的 commit 提交規範**
  - 連結：<https://www.jianshu.com/p/d264f88d13a49>
- **React - Function(Hooks) 與 Class Component**
  - 連結：<https://overreacted.io/zh-hans/how-are-function-components-different-from-classes/>
- **React - 使用 Reselect 優化 React-Redux**
  - 連結：<https://hipacloud.com/blog/hipa-react-2>
- **React - syntheticEvent 合成事件**
  - 連結：<https://www.facebook.com/103934994422018/posts/201695671312616/>
  - 連結：<https://reactjs.bootcss.com/docs/legacy-event-pooling.html>
  - 連結：<http://www.ayqy.net/blog/dive-into-react-fiber/>
  - 連結：<https://reactjs.bootcss.com/docs/events.html>
- **Tailwind、Bootstrap 5 的區別**
  - 圖片：<https://i2.wp.com/terminalstack.com/wp-content/uploads/2021/07/www.terminalstack.com_.png?w=2245&ssl=1>
  - 連結：<https://blog.hiskio.com/tailwind-css-or-bootstrap/>
- **關鍵渲染路徑**
  - 圖片：<https://developers.google.com/web/fundamentals/performance/critical-rendering-path/images/cssom-construction.png>
  - 圖片：<https://developers.google.com/web/fundamentals/performance/critical-rendering-path/images/cssom-tree.png>
  - 圖片：<https://developers.google.com/web/fundamentals/performance/critical-rendering-path/images/render-tree-construction.png>
  - 連結：<https://developer.mozilla.org/zh-TW/docs/Web/API/Window/getComputedStyle>
- **優化關鍵渲染路徑**
  - 圖片：<https://developers.google.com/web/fundamentals/performance/critical-rendering-path/images/progressive-rendering.png?hl=zh-cn>
- **讓你網站被看見 - 前端 SEO**
  - 圖片：<https://frankchiu.io/wp-content/uploads/2021/02/Image-4.png.webp>
  - 連結：<https://deltamarketing.com.tw/%E5%81%9A%E5%A5%BD-h-%E6%A8%99%E7%B1%A4%E9%85%8D%E7%BD%AE%EF%BC%8C%E5%BE%9E%E5%B0%8F%E7%B4%B0%E7%AF%80%E6%8F%90%E5%8D%87-seo-%E6%8E%92%E5%90%8D%EF%BC%81/>
  - 連結：<https://www.gushiciku.cn/pl/gyfT/zh-tw>
  - 連結：<https://www.gushiciku.cn/pl/a0wl/zh-tw>
- **略懂非懂的 HTTP 快取**
  - 連結：<https://www.haolit.cc/blogs/frontEnd/2019/20190609_1.html>
- **輸入網址後，瀏覽器經歷了什麼？**
  - 連結：<https://www.haolit.cc/blogs/frontEnd/2023/20230106_1.html>
  - 連結：<https://www.haolit.cc/blogs/frontEnd/2021/20211031_1.html#html-%E8%BD%89%E5%8C%96%E6%88%90-dom>
  - 連結：<https://www.haolit.cc/blogs/frontEnd/2021/20211031_1.html#%E8%BC%89%E5%85%A5%E7%B6%B2%E7%AB%99%E4%B8%BB%E8%A6%81%E6%AD%A5%E9%A9%9F>
- **5 個 CSS 需要知道的功能**
  - 圖片：<https://udemy.benesse.co.jp/wp-content/uploads/iStock-1286889744-detail.jpg>
- **未來的 CSS：Anchor Position**
  - 圖片：<https://wd.imgix.net/image/Dyx9FwYgMyNqy1kMGx8Orz6q0qC3/Z0GuV0LnyJ029Mxjw0AE.jpg?auto=format&w=1600>
  - 連結：<https://www.haolit.cc/blogs/frontEnd/2023/20230918_1.html>
- **TheF2E Week1 番茄鐘**
  - 連結：<https://www.youtube.com/audiolibrary/soundeffects?ar=3>
  - 連結：<https://www.haolit.cc/TheF2E_Week1_Pomodoro/dist/#/>
  - 連結：<https://www.haolit.cc/TheF2E_Week1_Pomodoro/>
- **TheF2E Week2 新接龍**
  - 連結：<https://zh.wikipedia.org/wiki/%E6%96%B0%E6%8E%A5%E9%BE%8D>
  - 連結：<https://www.haolit.cc/TheF2E_Week2_FreeCell/dist/>
- **Bootstrap 5 與 RWD**
  - 連結：<https://github.com/EasonChang0115/hex-bootstrap5-course/blob/main/cdn-install-demo/index.html>
- **Design Pattern ＆ Facade**
  - 連結：<https://www.haolit.cc/blogs/other/2021/20210427_1.html#solid>
- **Design Pattern - Bridge**
  - 連結：<https://www.dofactory.com/javascript/design-patterns/bridge>
  - 連結：<http://twmht.github.io/blog/posts/design-pattern/bridge.html>
- **我的第一個 P5.js 入門**
  - 圖片：<https://res.cloudinary.com/practicaldev/image/fetch/s--i8Zh-r_t--/c_imagga_scale,f_auto,fl_progressive,h_420,q_auto,w_1000/https://dev-to-uploads.s3.amazonaws.com/i/6ef3q4lxgm4i55sqhxsa.png>
  - 連結：<https://course.creativecoding.in/note/chap/2>
- **P5.js 常用繪圖工具**
  - 圖片：<https://res.cloudinary.com/practicaldev/image/fetch/s--i8Zh-r_t--/c_imagga_scale,f_auto,fl_progressive,h_420,q_auto,w_1000/https://dev-to-uploads.s3.amazonaws.com/i/6ef3q4lxgm4i55sqhxsa.png>
- **CSRF Cross-site request forgery**
  - 圖片：<https://storage.googleapis.com/image.blocktempo.com/2021/08/Source%EF%BC%9ASimplilearn-.jpg>
- **SSRF Server-Side Request Forgery**
  - 圖片：<https://storage.googleapis.com/image.blocktempo.com/2021/08/Source%EF%BC%9ASimplilearn-.jpg>
- **用 Header 來讓網站更安全**
  - 圖片：<https://storage.googleapis.com/image.blocktempo.com/2021/08/Source%EF%BC%9ASimplilearn-.jpg>
  - 連結：<https://developer.mozilla.org/zh-TW/docs/Web/HTTP/Basics_of_HTTP/MIME_types>
- **XSS Cross Site Scripting**
  - 圖片：<https://storage.googleapis.com/image.blocktempo.com/2021/08/Source%EF%BC%9ASimplilearn-.jpg>
