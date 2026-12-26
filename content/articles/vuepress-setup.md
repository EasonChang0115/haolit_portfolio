---
title: VuePress 基本建置流程
date: 2019-05-13
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - vue
summary: 當年用還沒正式發布的 VuePress 1.x 架文件網站，現在同樣的需求多半用 VitePress。這篇先交代兩者的差別，再用 VitePress 走一次建置、導覽列、側邊欄和多語系。
keyPoints:
  - "新的文件網站建議用 VitePress，它是 Vue 團隊以 Vite 打造的靜態網站產生器。"
  - "VitePress 用資料夾和 Markdown 檔案決定網址，設定集中在 .vitepress/config.js。"
  - "VitePress 的 Markdown 檔裡可以直接寫 Vue 元件和語法。"
faq:
  - q: "舊的 VuePress 1.x 網站需要馬上搬嗎？"
    a: "能正常建置的話不急，但要加功能或升級 Node.js 時，搬到 VitePress 通常比修舊相依套件省事。"
  - q: "VitePress 和 Nuxt 怎麼選？"
    a: "以文章和文件為主用 VitePress，需要伺服器端邏輯或完整應用程式功能用 Nuxt。"
legacyPath: /blogs/frontEnd/2019/20190523_1.html
---

VuePress 是尤雨溪自己拿來寫文件用的工具。只要是工程師都需要寫文件留紀錄（我文件寫很爛），我蠻喜歡這種風格，所以當時寫了這篇。

## 當時和現在

2019 年寫的時候用的是還沒正式發布的 VuePress 1.x（`npm install vuepress@next`），底下是 webpack。後來 Vue 團隊把重心放到 VitePress：新的文件網站建議用 VitePress，它是 Vue 團隊以 Vite 打造的靜態網站產生器。VuePress 2 也還在開發，寫這次更新時還是 RC。

概念沒什麼變：寫 Markdown，產出靜態網頁，需要互動的地方放 Vue。下面用 VitePress 1.6 走一次。

## 建置

```bash
mkdir my-docs && cd my-docs
npm init -y
npm pkg set type=module
npm add -D vitepress
npm pkg set scripts.dev='vitepress dev docs' scripts.build='vitepress build docs' scripts.preview='vitepress preview docs'
```

也可以跑 `npx vitepress init`，它會問幾個問題幫你產生檔案。

## 資料夾就是網址

```text
my-docs
├─ docs
│  ├─ .vitepress
│  │  └─ config.js
│  ├─ public/          # 靜態檔，例如 favicon
│  ├─ index.md         # 首頁
│  ├─ articles
│  │  ├─ index.md      # /articles/
│  │  └─ one.md        # /articles/one.html
│  └─ en
│     └─ index.md      # /en/
└─ package.json
```

VitePress 用資料夾和 Markdown 檔案決定網址，設定集中在 `.vitepress/config.js`。

## 設定

```javascript
import { defineConfig } from 'vitepress'

export default defineConfig({
  base: '/', // 部署在子路徑時改這裡
  title: '我的筆記',
  description: '用 VitePress 寫的文件網站',
  lastUpdated: true, // 用 git 提交時間顯示最後更新
  themeConfig: {
    nav: [
      { text: '首頁', link: '/' },
      { text: '文章', link: '/articles/' },
      {
        text: '更多',
        items: [
          { text: '項目一', link: '/articles/one' },
          { text: 'GitHub', link: 'https://github.com/' },
        ],
      },
    ],
    sidebar: {
      '/articles/': [
        {
          text: '文章',
          collapsed: false,
          items: [
            { text: '總覽', link: '/articles/' },
            { text: '第一篇', link: '/articles/one' },
          ],
        },
      ],
    },
    search: { provider: 'local' },
  },
  markdown: { lineNumbers: true },
  locales: {
    root: { label: '繁體中文', lang: 'zh-TW' },
    en: { label: 'English', lang: 'en-US', themeConfig: { nav: [{ text: 'Home', link: '/en/' }] } },
  },
})
```

- `nav` 是上方選單，有 `items` 就變下拉。
- `sidebar` 可以依路徑給不同內容。
- `locales` 做多語系，`root` 是預設語言，其他語言放在同名資料夾。
- 本機搜尋只要一行。

## 首頁

`docs/index.md` 的 frontmatter：

```yaml
---
layout: home
hero:
  name: 我的筆記
  tagline: 邊做邊記
  actions:
    - theme: brand
      text: 開始看
      link: /articles/
features:
  - title: Markdown 就能寫
    details: 一個檔案一頁。
  - title: 裡面可以用 Vue
    details: 直接在 Markdown 放元件。
---
```

## 在 Markdown 裡寫 Vue

VitePress 的 Markdown 檔裡可以直接寫 Vue 元件和語法：

```markdown
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<button @click="count++">按了 {{ count }} 次</button>
```

## 跑起來

```bash
npm run dev      # 開發
npm run build    # 輸出到 docs/.vitepress/dist
npm run preview  # 預覽輸出結果
```

`dist` 丟到任何靜態空間就能上線。其他設定看 [VitePress 官網](https://vitepress.dev/)。

---
訂正：舊版的設定檔少了幾個逗號會直接壞掉，整篇改用現行工具重寫。
