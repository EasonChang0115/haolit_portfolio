---
title: 使用 Vue-cli 4 / Vue 3 開發 i18n 國際化多國語言
date: 2021-06-25
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - vue
summary: Vue 3 專案用 vue-i18n 做多國語言：語言包怎麼放、元件裡怎麼翻譯、怎麼切換語言並記住選擇。以 Vite 和 vue-i18n 11 為準。
keyPoints:
  - "vue-i18n 11 建議用 Composition API 模式，建立時要設定 legacy: false。"
  - "在 Composition API 模式下，locale 是 ref，程式裡要改 locale.value。"
  - "v-t 指令和 Legacy API 模式在 vue-i18n 11 已標示棄用。"
faq:
  - q: "安裝時還要加 @next 嗎？"
    a: "不用，@next 是 Vue 3 版本剛推出時的過渡寫法，現在直接安裝 vue-i18n。"
  - q: "元件外面要怎麼翻譯文字？"
    a: "引入建立好的 i18n 實例，用 i18n.global.t 和 i18n.global.locale.value。"
legacyPath: /blogs/frontEnd/2021/20210625_1.html
---

之前在 Vue 2 加 Vue CLI 3 的專案配過多國語言，改成 Vue 3 後踩了很多坑。當時 Vue 3 剛出一年，教學很少，Composition API 好用，但也有很多坑要填。

## 當時和現在

2021 年用 Vue CLI 4、`npm install vue-i18n@next`。現在 Vue CLI 進入維護模式，新專案用 Vite；`vue-i18n` 版本是 11，直接安裝就好：

```bash
npm install vue-i18n
```

## 結構

```text
src/
├─ locales/
│  ├─ zh-TW.json
│  └─ en.json
├─ plugins/
│  └─ i18n.js
├─ App.vue
└─ main.js
```

語言包要放前端還是由 API 提供，看前後端怎麼協調。

```json
{
  "hello_world": "你好，世界",
  "greet": "哈囉 {name}"
}
```

`en.json` 用同樣的 key 放英文。

## 建立實例

vue-i18n 11 建議用 Composition API 模式，建立時要設定 `legacy: false`：

```javascript
import { createI18n } from 'vue-i18n'
import en from '../locales/en.json'
import zhTW from '../locales/zh-TW.json'

export default createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') ?? 'zh-TW',
  fallbackLocale: 'en', // 缺翻譯時退回的語言
  messages: { 'zh-TW': zhTW, en },
})
```

```javascript
import { createApp } from 'vue'
import App from './App.vue'
import i18n from './plugins/i18n.js'

createApp(App).use(i18n).mount('#app')
```

## 在元件裡用

```html
<script setup>
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

watch(
  locale,
  (value) => {
    localStorage.setItem('locale', value)
    document.documentElement.lang = value
  },
  { immediate: true },
)
</script>

<template>
  <h1>{{ $t('hello_world') }}</h1>
  <p>{{ t('greet', { name: 'Eason' }) }}</p>
  <select v-model="locale">
    <option value="zh-TW">中文</option>
    <option value="en">English</option>
  </select>
</template>
```

模板裡用 `$t`，`<script setup>` 裡用 `t`。在 Composition API 模式下，`locale` 是 ref，程式裡要改 `locale.value`（模板裡 Vue 會自動解開）。上面順便把選擇存起來，也更新 `<html lang>`，瀏覽器和螢幕報讀器才知道現在是什麼語言。

## 元件以外

store 或一般模組裡沒有 `useI18n`，引入實例：

```javascript
import i18n from './plugins/i18n.js'

i18n.global.locale.value = 'en'
console.log(i18n.global.t('hello_world'))
```

## v-t 呢

以前有 `v-t` 指令可以寫 `<h1 v-t="'hello_world'"></h1>`。`v-t` 指令和 Legacy API 模式在 vue-i18n 11 已標示棄用，新程式用 `t` / `$t`。舊專案要升版先看[官方的遷移指南](https://vue-i18n.intlify.dev/guide/migration/breaking11.html)。

---
訂正：舊版說 v-t 無法切換語言不正確；安裝方式和 API 已依現行版本更新。
