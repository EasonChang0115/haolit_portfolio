---
title: Javascript Promise
date: 2020-01-30
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: Promise 是「未來才會知道結果」的物件。整理三種狀態、then 和 catch 的串接、執行順序、Promise.all 等組合方法，以及它解決了 callback 的哪些問題。
keyPoints:
  - "Promise 只有 pending、fulfilled、rejected 三種狀態，一旦定案就不會再變。"
  - "傳給 new Promise 的函式會立刻同步執行，then 裡的回呼則一定晚一步才執行。"
  - "then 會回傳一個新的 Promise，所以非同步步驟可以一個接一個串起來。"
faq:
  - q: "Promise.all 和 Promise.allSettled 差在哪？"
    a: "Promise.all 只要有一個失敗就整個失敗，Promise.allSettled 會等全部結束，再回報每一個的結果。"
  - q: "async/await 和 Promise 是兩回事嗎？"
    a: "不是，async 函式回傳的就是 Promise，await 是等它定案的另一種寫法。"
legacyPath: /blogs/frontEnd/2020/20200130_1.html
---

非同步最早的寫法是 [callback]：把後續要做的事包成函式傳進去。問題是層層巢狀的 callback hell，還有把函式交給第三方套件後，不知道它會被呼叫幾次。Promise 出來就有解了。

先說清楚，不是所有 callback 都是非同步的，陣列的 `map`、`forEach` 就是同步執行。計時器、I/O、網路回應、事件監聽這些才是。

## Promise 是什麼

一個代表「未來才會知道結果」的物件。Promise 只有 pending、fulfilled、rejected 三種狀態，一旦定案就不會再變，任何時候去問都拿得到同一個結果。

![Promise 狀態圖：pending 可以變成 fulfilled 或 rejected，之後不再改變](/images/posts/js-promise/01.svg)

```javascript
const promise = new Promise((resolve, reject) => {
  resolve('第一次')
  resolve('第二次') // 沒有作用
  reject(new Error('太晚了')) // 也沒有作用
})

promise.then((value) => console.log(value)) // 第一次
```

## 執行順序

傳給 `new Promise` 的函式會立刻同步執行，`then` 裡的回呼則一定晚一步才執行，就算 Promise 早就定案了也一樣。

```javascript
const promise = new Promise((resolve) => {
  console.log('promise 宣告')
  resolve()
})

promise.then(() => console.log('resolve'))
console.log('Hello!!')

// promise 宣告
// Hello!!
// resolve
```

那些回呼排在 microtask 佇列，[Event Loop] 那篇有講。

同一個 Promise 物件，裡面的工作只做一次，之後呼叫幾次 `then` 都拿同一個結果。想重新做一次，就包成函式，每次呼叫產生新的 Promise：

```javascript
function doSomethingAsync(isSuccess) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (isSuccess) resolve('success')
      else reject(new Error('something wrong'))
    }, 100)
  })
}

doSomethingAsync(false)
  .then((value) => console.log(value))
  .catch((error) => console.log(error.message)) // something wrong
```

## then 和 catch

`then(成功的回呼, 失敗的回呼)`，`catch(fn)` 就是 `then(undefined, fn)`。建議用 `catch`，因為它連前面 `then` 裡丟出的錯誤也接得到。

`then` 會回傳一個新的 Promise，所以非同步步驟可以一個接一個串起來。回呼裡 `return` 什麼，下一個 `then` 就拿到什麼；回傳 Promise 的話會等它定案。

```javascript
const wait = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms))

wait('A', 100)
  .then((a) => wait(a + 'B', 50))
  .then((ab) => wait(ab + 'C', 150))
  .then((abc) => console.log(abc)) // ABC
  .catch((error) => console.error(error))
  .finally(() => console.log('結束'))
```

以前像洋蔥一樣一層一層的東西，攤平了。新手常見的錯是在 `then` 裡忘了 `return`，下一步就拿到 `undefined`，而且不會等。

## async / await

同樣的流程，現在多半這樣寫：

```javascript
async function run() {
  try {
    const a = await wait('A', 100)
    const ab = await wait(a + 'B', 50)
    console.log(ab) // AB
  } catch (error) {
    console.error(error)
  }
}
run()
```

`async` 函式回傳的就是 Promise，`await` 是等它定案的另一種寫法。

## 同時跑很多個

彼此不相干的工作不要一個一個 `await`：

```javascript
const results = await Promise.all([wait('1 秒', 100), wait('2 秒', 200)])
console.log(results) // [ '1 秒', '2 秒' ]，順序照傳入的順序

const settled = await Promise.allSettled([wait('ok', 10), Promise.reject(new Error('壞了'))])
console.log(settled.map((r) => r.status)) // [ 'fulfilled', 'rejected' ]
```

| 方法 | 什麼時候定案 |
| --- | --- |
| `Promise.all` | 全部成功，或第一個失敗 |
| `Promise.allSettled` | 全部結束，不管成敗 |
| `Promise.race` | 第一個定案的，成敗都算 |
| `Promise.any` | 第一個成功的，全部失敗才失敗 |

`Promise.all` 失敗時，其他的工作不會被取消，只是結果沒人理。

## 它解決了什麼

**callback hell**：巢狀變成一條鏈。

**信任問題**：把 callback 交給第三方，它可能呼叫兩次或不呼叫。拿回 Promise 之後，成功或失敗最多一次，什麼時候接 `then` 由我們決定，控制權回到手上。它還是可能永遠不定案，需要的話自己加逾時，例如 `fetch(url, { signal: AbortSignal.timeout(5000) })`。「控制權」這個角度可以參考《You Don't Know JS》的非同步章節。

---
訂正：舊版的輸出註解寫錯，宣告範例有語法問題；瀏覽器支援那段已過時，現在不需要 polyfill。

[callback]: /articles/js-callback
[Event Loop]: /articles/js-event-loop
