---
title: React - 使用 Reselect 優化 React-Redux
date: 2021-07-07
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - react
summary: store 裡不相干的資料一變，useSelector 的計算就重跑。用購物車當例子，看 Reselect 的 createSelector 怎麼把衍生資料快取起來，以及什麼時候不需要它。
keyPoints:
  - "store 只要有任何更新，畫面上每個 useSelector 的 selector 都會再執行一次。"
  - "createSelector 在輸入沒有改變時直接回傳上次的結果，不重新執行計算函式。"
  - "selector 回傳新的陣列或物件時，即使內容相同，元件也會重新渲染。"
faq:
  - q: "用 Redux Toolkit 需要另外安裝 reselect 嗎？"
    a: "不需要，Redux Toolkit 直接匯出 createSelector。"
  - q: "只是從 store 拿一個值，需要 createSelector 嗎？"
    a: "不需要，直接回傳現有的值沒有計算成本，參照也不會變。"
legacyPath: /blogs/frontEnd/2021/20210707_1.html
---

用 Redux 的時候會發現，明明某份資料沒變，跟它有關的計算卻一直重跑。資料少還好，資料一多或計算很重，使用者體驗就變差了。

畫面卡的原因大概有這幾種：後端 API 回應太慢（直接甩鍋）、元件渲染太慢、元件重複渲染。這篇處理的是重複計算。

## 問題

最近在寫購物車，就拿它當例子。state 長這樣：

```javascript
const initialState = {
  remark: '',
  hidden: true,
  cartItems: [],
}
```

購物車圖示上要顯示總數量：

```jsx
const itemCount = useSelector(({ cart: { cartItems } }) => {
  console.log('計算 itemCount')
  return cartItems.reduce((total, item) => total + item.quantity, 0)
})
```

看起來沒問題，可是改 `remark` 或切換 `hidden` 的時候，「計算 itemCount」照樣一直印。

原因是 React-Redux 沒辦法事先知道你的函式讀了哪些欄位。store 只要有任何更新，畫面上每個 `useSelector` 的 selector 都會再執行一次，再拿回傳值和上次比較（`===`），不同才重新渲染。所以數字沒變時元件不會重畫，但計算已經做了。

## createSelector

[Reselect](https://github.com/reduxjs/reselect) 是一個很小的函式庫，用來做衍生資料的記憶化（memoization）。它收兩種東西：

- input selector：從 state 取出原始資料，要很便宜。
- result function：拿 input selector 的結果做計算。

`createSelector` 在輸入沒有改變時直接回傳上次的結果，不重新執行計算函式。

```javascript
import { createSelector } from '@reduxjs/toolkit'

const selectCartItems = (state) => state.cart.cartItems

export const selectCartItemsCount = createSelector([selectCartItems], (cartItems) => {
  console.log('計算 itemCount')
  return cartItems.reduce((total, item) => total + item.quantity, 0)
})
```

```jsx
const itemCount = useSelector(selectCartItemsCount)
```

現在改 `remark`，`selectCartItems` 拿到的還是同一個陣列，計算就跳過了。selector 可以組合，一個 selector 的輸出當另一個的輸入。

前提是 reducer 要用不可變的方式更新。直接 `push` 進原本的陣列，參照沒變，selector 會以為什麼都沒發生。Redux Toolkit 的 `createSlice` 用 Immer 幫你處理掉了。

## 另一個常見問題：回傳新參照

```javascript
const expensiveItems = useSelector((state) =>
  state.cart.cartItems.filter((item) => item.price > 100),
)
```

`filter` 每次都回傳新陣列。selector 回傳新的陣列或物件時，即使內容相同，元件也會重新渲染。開發模式下 React-Redux 還會印警告提醒你。這種情況就很適合用 `createSelector` 包起來：

```javascript
const selectExpensiveItems = createSelector([selectCartItems], (items) =>
  items.filter((item) => item.price > 100),
)
```

## 不需要用的時候

只是從 store 拿一個值，不需要 `createSelector`，直接回傳現有的值沒有計算成本，參照也不會變：

```javascript
const remark = useSelector((state) => state.cart.remark)
```

有點像 Vuex 的 getters，只是 Vue 靠響應式系統知道誰依賴誰，Redux 這邊得靠你把輸入列清楚。

---
訂正：舊版說 Reselect 是 Redux 的 middleware，它只是一個做記憶化的函式庫。
