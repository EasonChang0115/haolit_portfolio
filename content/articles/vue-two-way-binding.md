---
title: 實現 Vue 雙向綁定(MVVM)
date: 2019-06-21
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - vue
summary: 用幾十行 JavaScript 做出「改資料畫面跟著變、打字資料跟著變」。先照 Vue 2 的 Object.defineProperty 做一版，再看 Vue 3 為什麼改用 Proxy。
keyPoints:
  - "雙向綁定是兩件事的組合：資料改變時更新畫面，使用者輸入時更新資料。"
  - "Vue 2 用 Object.defineProperty 攔截屬性的讀寫，Vue 3 改用 Proxy 攔截整個物件。"
  - "Object.defineProperty 偵測不到事後新增或刪除的屬性。"
faq:
  - q: "Vue 的 v-model 做了什麼？"
    a: "v-model 是語法糖，在原生輸入框上大致等於綁定 value 再監聽 input 事件。"
  - q: "React 有雙向綁定嗎？"
    a: "React 沒有內建，受控元件要自己寫 value 和 onChange。"
legacyPath: /blogs/frontEnd/2019/20190621_1.html
---

用過 Vue 或 React 的人大概都好奇過：為什麼改了資料，畫面自己就更新了？

## MVVM 是什麼

MVVM 是 Model-View-ViewModel 的縮寫。Model 是資料和商業邏輯，View 是畫面，兩邊不直接溝通，中間的 ViewModel 負責同步。開發者只要改資料，不用手動操作 DOM。

雙向綁定是兩件事的組合：資料改變時更新畫面，使用者輸入時更新資料。第二件事很簡單，監聽 `input` 事件就好。麻煩的是第一件：怎麼知道資料被改了？

## 各家的做法

- **React**：你呼叫 `setState` 告訴它資料變了，它重新執行元件，比較前後的 [Virtual DOM] 再更新畫面。
- **Vue**：攔截資料的讀寫，誰讀過就記下來，改的時候通知它。
- **Angular**：傳統做法是在事件、計時器、網路回應之後做變更偵測（dirty checking），新版可以改用 signals。

下面照 Vue 的想法做一個迷你版。模板用單層大括號 `{ title }`，輸入框用 `my-model` 屬性。

```html
<div id="app">
  <h1>{ title }</h1>
  <h3>姓名: { firstName } { lastName }</h3>
  <input my-model="firstName">
  <input my-model="lastName">
  <input my-model="title">
</div>
```

## 三個步驟

1. 監聽資料：把每個屬性換成 getter / setter。
2. 解析畫面：找出用到資料的文字節點和輸入框。
3. 訂閱：資料改了，執行對應的更新函式。

```javascript
class MyVue {
  constructor({ el, data }) {
    this.data = data
    this.signals = {} // { 屬性名: [更新函式] }
    this.observe(data)
    this.compile(document.querySelector(el))
  }

  observe(obj) {
    for (const key of Object.keys(obj)) {
      let value = obj[key]
      Object.defineProperty(obj, key, {
        get: () => value,
        set: (next) => {
          value = next
          this.notify(key)
        },
      })
    }
  }

  watch(key, handler) {
    ;(this.signals[key] ??= []).push(handler)
  }

  notify(key) {
    this.signals[key]?.forEach((handler) => handler())
  }

  compile(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      this.bindText(node)
    } else if (node.hasAttribute('my-model')) {
      this.bindInput(node)
    } else {
      node.childNodes.forEach((child) => this.compile(child))
    }
  }

  bindText(node) {
    const template = node.textContent
    const pattern = /\{\s*(\w+)\s*\}/g
    const keys = [...template.matchAll(pattern)].map((match) => match[1])
    if (keys.length === 0) return
    const render = () => {
      node.textContent = template.replace(pattern, (_, key) => this.data[key])
    }
    keys.forEach((key) => this.watch(key, render))
    render()
  }

  bindInput(input) {
    const key = input.getAttribute('my-model')
    const render = () => {
      if (input.value !== this.data[key]) input.value = this.data[key]
    }
    input.addEventListener('input', () => {
      this.data[key] = input.value
    })
    this.watch(key, render)
    render()
  }
}

const app = new MyVue({
  el: '#app',
  data: { title: '測試', firstName: 'Jon', lastName: 'Snow' },
})
```

在輸入框打字，上面的標題跟著變；在主控台打 `app.data.title = '哈囉'`，輸入框和標題也一起變。

兩個細節。更新的是文字節點的 `textContent`，不是整段 `innerHTML`：換掉 `innerHTML` 會把裡面的元素重建、事件全掉，使用者輸入的字串還會被當成 HTML。`render` 用的是一開始存下來的 `template`，不然替換一次之後 `{ title }` 就不見了。

## Vue 3 改用 Proxy

`Object.defineProperty` 是一個屬性一個屬性去包，所以它偵測不到事後新增或刪除的屬性，改陣列索引也抓不到。Vue 2 才需要 `Vue.set` 這種補丁。

Vue 2 用 `Object.defineProperty` 攔截屬性的讀寫，Vue 3 改用 `Proxy` 攔截整個物件：

```javascript
function reactive(target, notify) {
  return new Proxy(target, {
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver)
      notify(key)
      return ok
    },
    deleteProperty(obj, key) {
      const ok = Reflect.deleteProperty(obj, key)
      notify(key)
      return ok
    },
  })
}

const state = reactive({ a: 1 }, (key) => console.log('變了', key))
state.b = 2 // 變了 b
delete state.a // 變了 a
```

真正的 Vue 還做了很多事：讀取時自動收集依賴、深層物件、把多次修改併成一次更新。細節看官方的[深入響應式系統](https://vuejs.org/guide/extras/reactivity-in-depth.html)。

## 在 Vue 裡

`v-model` 是語法糖，在原生輸入框上大致等於綁定 `value` 再監聽 `input` 事件：

```html
<input v-model="title">
<input :value="title" @input="title = $event.target.value">
```

實際上它還會處理中文輸入法，組字過程中不更新，選完字才更新。自己寫的版本沒處理這個。

---
訂正：舊版說 Angular 用 setInterval 定時檢查資料；畫面更新改用文字節點，不再整段替換 innerHTML。

參考：[使用 JavaScript 建構響應式引擎](https://juejin.im/post/58dc9da661ff4b0061547ca0)

[Virtual DOM]: /articles/react-virtual-dom
