# SPEC — HAO Lit

Eason 的個人網站：技術文章、作品、關於我、聯絡。設計見 [docs/design-direction.md](./docs/design-direction.md)。

## 技術

Next.js 16（App Router，全部靜態產生）、React 19、TypeScript 5、Tailwind CSS 4、three.js（只有首頁）。套件版本以 `package.json` 為準。

## 指令

```bash
pnpm install
pnpm dev        # http://localhost:3002
pnpm build      # 先切中文字型子集，再 next build
pnpm start
pnpm test
pnpm typecheck
pnpm lint
```

新增或修改文字後，要重新跑 `pnpm dev` 或 `pnpm build`（或單獨跑 `pnpm fonts`），新字才會進字型子集。

## 路由

| 路徑 | 內容 |
| --- | --- |
| `/` | 首頁 |
| `/articles`、`/articles/[slug]` | 文章列表、文章 |
| `/archive` | 時間軸：文章依年份排列 |
| `/topics`、`/topics/[topic]`、`/tags`、`/tags/[tag]`、`/search` | 主題、標籤、站內搜尋 |
| `/projects`、`/projects/[slug]` | 作品列表、作品 |
| `/services`、`/about`、`/contact` | 合作、關於我、聯絡 |
| `/sitemap.xml`、`/robots.txt`、`/rss.xml`、`/llms.txt`、`/articles/[slug].md`、`/search-index.json` | 給搜尋引擎和 AI 讀 |

舊部落格網址的轉址由 `src/lib/redirects.ts` 依 `src/data/legacy.json` 產生。

## 內容放哪裡

- 文章：`content/articles/*.md`
- 作品：`src/data/works.ts`（`cover`、`story` 有資料才顯示；截圖放 `public/images/works/`）
- 個人資料、經歷、技術、首頁成果、照片、聯絡信箱、個人頁面連結：`src/data/profile.ts`
- 導覽清單：`src/lib/nav.ts`
- 網站名稱、網址、作者：`src/lib/site.ts`
- 作品與首頁的粒子形狀：`src/lib/shapes.ts`，改完跑 `scripts/particle-art.mjs` 重新產生 SVG
