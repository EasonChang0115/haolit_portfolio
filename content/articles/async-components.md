---
title: 為什麼要用非同步元件？
date: 2023-08-10
updated: 2026-12-26
topic: 前端
tags:
  - performance
summary: 畫面上不一定馬上用到的元件，可以等要用時再下載。整理 Vue 的 defineAsyncComponent、路由延遲載入，以及跨專案共用元件的 module federation。
keyPoints:
  - "非同步元件在需要時才載入，首頁不用先下載用不到的程式。"
  - "Module Federation 讓不同專案在執行時共用同一份元件。"
  - "公用元件集中在一個地方更新，各專案不用重新安裝套件。"
legacyPath: /blogs/frontEnd/2023/20230810_1.html
---

開發前端網站時會把畫面元件化，方便維護和重複使用。元件一多，有些不一定會馬上用到，例如提示視窗。如果希望用到的時候才載入，就需要非同步元件。

切元件本來就是為了關注點分離、跨專案使用、降低複雜度。非同步載入是切好之後多出來的好處：僅在需要時才從伺服器載入相關元件。

## Vue 的 `defineAsyncComponent`

```javascript
import { defineAsyncComponent } from 'vue';

const AsyncComp = defineAsyncComponent(() => import('./components/MyComponent.vue'));
```

這是開發 Vue 時最常用到的寫法。真正讓程式被切開的是 `import()`：Vite 和 webpack 看到它，會把那個檔案當成分割點，另外打包成一個 chunk。`defineAsyncComponent` 負責把「載入中的 Promise」包成一個可以直接放進樣板的元件。

全域註冊：

```javascript
app.component(
  'MyComponent',
  defineAsyncComponent(() => import('./components/MyComponent.vue')),
);
```

在父元件裡用：

```html
<script setup>
import { defineAsyncComponent } from 'vue';

const AdminPage = defineAsyncComponent(() => import('./components/AdminPageComponent.vue'));
</script>

<template>
  <AdminPage />
</template>
```

## 載入中和載入失敗

既然是非同步，就要處理慢和失敗：

```javascript
const AsyncComp = defineAsyncComponent({
  loader: () => import('./Foo.vue'),

  // 載入中顯示的元件
  loadingComponent: LoadingComponent,
  // 等多久才顯示載入中，預設 200ms
  delay: 200,

  // 失敗時顯示的元件
  errorComponent: ErrorComponent,
  // 超過這個時間就當失敗，預設 Infinity
  timeout: 3000,
});
```

`delay` 是為了避免網路很快時，載入畫面閃一下反而更難看。

## 路由的延遲載入

用 `create-vue` 開專案，產生的 router 裡有些頁面是這樣寫的：

```javascript
const routes = [
  { path: '/about', component: () => import('../views/AboutView.vue') },
];
```

Router 本身不會自動幫你切，是這個動態 `import` 讓 About 頁面被分出去。另外，路由元件直接給函式就好，[不要再用 `defineAsyncComponent` 包一層](https://router.vuejs.org/guide/advanced/lazy-loading.html)。

不是切越細越好。首屏一定會用到的東西拆出去，只是多一次請求。

## Vite federation

federation 意思是聯合、聯邦、結盟。想一個情境：公司通常有一套 design guideline，可能是拿 Bootstrap 或 Element UI 客製的，A、B、C 好幾個專案都在用。改一個元件的顏色，每個專案都要更新、重跑 CI/CD、重新發布，十個專案做十次，很沒有效率。

能不能讓 A 專案發布元件，B 專案在執行時直接載入？這就是 module federation 想做的事。Vite 上可以用 [`@originjs/vite-plugin-federation`](https://github.com/originjs/vite-plugin-federation)，或是 Module Federation 官方的 [`@module-federation/vite`](https://github.com/module-federation/vite)。前者的版本更新比較慢（寫這次更新時最新版是 2025 年 4 月的 1.4.1），新專案建議先看後者。

好處是可以細到元件等級的微前端，讓公用元件更方便管理、降低維運成本。

代價也不小：

- CSS 可能互相污染，元件裡避免寫全域樣式。
- 沒有沙箱，JavaScript 的全域變數可能打架。
- 版本控制不容易。A 改壞了，B 沒有部署也跟著壞。
- 建置目標要夠新，舊瀏覽器不支援（[相關錯誤說明](https://github.com/originjs/vite-plugin-federation#error-top-level-await-is-not-available-in-the-configured-target-environment)）。

如果只是想共用元件庫、不急著即時生效，發一個內部 npm 套件簡單很多。

參考資料

- [Vue：非同步元件](https://vuejs.org/guide/components/async.html)
