---
title: Nuxt.js 部署在 Docker 的步驟與大坑
date: 2019-08-08
updated: 2026-12-26
topic: 前端
tags:
  - nuxt
  - vue
  - Docker
summary: 把 SSR 的 Nuxt 專案包進 Docker。當年用 Node 10 和 Nuxt 2，現在用 Nuxt 4 只要把 .output 資料夾搬進最後的 image 就能跑。
keyPoints:
  - "Nuxt 4 建置出來的 .output 資料夾已經包含執行需要的相依套件，執行階段不用再 npm install。"
  - "多階段建置可以讓最後的 image 只放建置結果，不放原始碼和開發套件。"
  - "會隨環境改變的設定放在 runtimeConfig，啟動容器時用 NUXT_ 開頭的環境變數覆蓋。"
faq:
  - q: "靜態網站也需要在容器裡跑 Node.js 嗎？"
    a: "不需要，用 nuxt generate 產生靜態檔，交給任何靜態空間或 nginx 就可以。"
  - q: "node_modules 要複製進 image 嗎？"
    a: "不要從本機複製，寫進 .dockerignore，讓容器自己安裝。"
legacyPath: /blogs/frontEnd/2019/20190808_1.html
---

工作上需要 SSR，索性選了 Nuxt。部署時遇到蠻多困難和雷，其實是我自己也很久沒碰 Docker 了。就來記錄這個好用卻不太方便的東西。

## 當時和現在

當時用 `node:10.16.0` 和 Nuxt 2，把整個專案複製進容器裡 `npm install`，再 `npm start`。這兩個版本現在都停止維護了，不要照抄舊的 Dockerfile。

Nuxt 4 建置出來的 `.output` 資料夾已經包含執行需要的相依套件，執行階段不用再 `npm install`。部署簡單很多。

## 先決定要哪一種

- **靜態**：`nuxt generate`，產出 HTML、CSS、JavaScript，丟到靜態空間就好。
- **SSR**：`nuxt build`，需要一個 Node.js 伺服器在跑。

下面講 SSR。本機先確認跑得起來：

```bash
npm run build
node .output/server/index.mjs
```

## Dockerfile

```dockerfile
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

- 先只複製 `package.json` 和 lock 檔再安裝，程式碼改了但相依沒變時，安裝那層可以用快取。
- 多階段建置可以讓最後的 image 只放建置結果，不放原始碼和開發套件。
- `USER node` 讓伺服器不用 root 身分跑。

`.dockerignore`：

```text
node_modules
.nuxt
.output
.env
.git
npm-debug.log
```

不要從本機複製 `node_modules`，有些套件的二進位檔跟作業系統有關。`.env` 更不能打包進去。

## 建置和執行

```bash
docker build -t my-nuxt-app .
docker run -d --name my-nuxt -p 8081:3000 my-nuxt-app
```

容器裡聽 3000，對應到本機的 8081，打開 `http://localhost:8081`。指令是小寫的 `docker`。

## 設定不要寫死在 image 裡

同一個 image 要能在測試和正式環境用。會隨環境改變的設定放在 `runtimeConfig`，啟動容器時用 `NUXT_` 開頭的環境變數覆蓋：

```javascript
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  runtimeConfig: { public: { appName: 'dev' } },
})
```

```bash
docker run -d -p 8081:3000 -e NUXT_PUBLIC_APP_NAME=prod my-nuxt-app
```

`public` 底下的值會送到瀏覽器，密鑰放外層。

## 踩過的坑

1. 容器裡的 Node.js 版本要對。
2. 以前要自己設 `NUXT_HOST=0.0.0.0`，不然容器外連不到。現在的伺服器輸出預設就聽得到，想改埠號用 `PORT`。

當時這樣部署主要是讓測試人員和 UX/UI 先看到網站、確認畫面和功能，不是對外服務。要正式上線，前面還要有反向代理、HTTPS 和監控。Docker 指令不熟的話看[這篇]。

---
訂正：舊版用的 Node 10 和 Nuxt 2 都已停止維護，Dockerfile 也少了建置步驟。

[這篇]: /articles/docker-basic-commands
