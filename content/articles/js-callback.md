---
title: JavaScript Callback
date: 2019-07-24
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: callback 是學非同步的第一步。從最簡單的回呼函式、事件監聽、API 請求講到回呼地獄與控制權轉移，再看 Promise 和 async/await 解決了什麼。
keyPoints:
  - "當我們需要先完成某個動作，再執行另一個動作的時候，就會用到 callback。"
  - "錯誤優先的寫法可以讓錯誤處理一致，但擋不了回呼地獄和控制權轉移。"
faq:
  - q: "callback 是什麼？和非同步有什麼關係？"
    a: "callback 只是「傳給別人去呼叫的函式」，陣列的 map、forEach 收的 callback 就是同步執行的。"
legacyPath: /blogs/frontEnd/2019/20190724_1.html
---

這個主題我想了蠻久的，畢竟這是學 JavaScript 很重要的一步，深怕自己把觀念寫錯或誤導人。我會盡量用簡單的方式說明怎麼處理非同步。

當我們需要先完成某個動作，再執行另一個動作的時候，就會用到 callback。做法是把「後續要做的事」包成函式，交給前面那個動作，讓它做完時呼叫。

```javascript
function firstDoFunc(callback) {
  console.log('first function');
  callback();
}
function secondDoFunc() {
  console.log('second function');
}

firstDoFunc(secondDoFunc);
// first function
// second function
```

不過要先講清楚，callback 不一定是非同步的。callback 只是「傳給別人去呼叫的函式」，陣列的 `map`、`forEach` 收的 callback 就是同步執行的。非同步是指對方「晚一點」才呼叫。

## 事件監聽和計時器

```javascript
const button = document.getElementById('button');

function onClick() {
  console.log('clicked');
}

button.addEventListener('click', onClick);
```

這裡很容易手滑寫成 `onClick()`。多了括號就是當場執行一次，然後把回傳值（`undefined`）交給監聽器，之後怎麼點都沒反應。

`setTimeout`、`setInterval` 也一樣，傳函式進去：

```javascript
setTimeout(() => console.log('一秒後'), 1000);
console.log('我先');
```

## 拿 API 資料

真實情況常常是要 A 資料的內容去拿 B，再用 B 去拿 C。下面用一個假的 `request` 代替打 API，慣例是錯誤優先（error-first）：第一個參數放錯誤，成功時是 `null`。

```javascript
const data = {
  '/articles': [{ id: 1 }],
  '/articles/1': { authorId: 7 },
  '/authors/7': { name: 'Eason' },
};

function request(url, callback) {
  setTimeout(() => {
    if (url in data) callback(null, data[url]);
    else callback(new Error('404 ' + url));
  }, 10);
}

request('/articles', (error, articles) => {
  if (error) return console.log(error.message);
  request(`/articles/${articles[0].id}`, (error, article) => {
    if (error) return console.log(error.message);
    request(`/authors/${article.authorId}`, (error, author) => {
      if (error) return console.log(error.message);
      console.log(author.name); // Eason
    });
  });
});
```

## 兩個麻煩

**回呼地獄（callback hell）**：上面才三層，每層都要自己處理錯誤。再多幾層、中間加幾個判斷，就會像洋蔥一樣一層一層往右長，很難讀也很難改。

**控制權轉移（inversion of control）**：callback 交出去之後，什麼時候呼叫、呼叫幾次，是對方決定的。

```javascript
function thirdPartyPay(amount, callback) {
  callback();
  callback(); // 套件有 bug，叫了兩次
}

thirdPartyPay(100, () => console.log('扣款'));
// 扣款
// 扣款
```

如果 callback 裡做的是扣款，這就很嚴重了。

錯誤優先的寫法可以讓錯誤處理一致，但擋不了回呼地獄和控制權轉移。

## 後來：Promise 與 async/await

Promise 的狀態只會決定一次，重複呼叫 `resolve` 會被忽略；控制權也拿回來了，對方給你一個物件，什麼時候接 `.then` 由你決定。配上 `async`/`await`，巢狀直接攤平：

```javascript
const data = {
  '/articles': [{ id: 1 }],
  '/articles/1': { authorId: 7 },
  '/authors/7': { name: 'Eason' },
};
const request = (url) =>
  new Promise((resolve, reject) => {
    setTimeout(() => (url in data ? resolve(data[url]) : reject(new Error('404 ' + url))), 10);
  });

async function main() {
  try {
    const [first] = await request('/articles');
    const article = await request(`/articles/${first.id}`);
    const author = await request(`/authors/${article.authorId}`);
    console.log(author.name); // Eason
  } catch (error) {
    console.log(error.message);
  }
}
main();
```

現在打 API 直接用 `fetch` 就回 Promise 了。記得 `fetch` 遇到 404、500 不會 reject，要自己檢查 `response.ok`。事件監聽這種「會發生很多次」的事情，還是 callback 的主場。

---

訂正：舊版 `$.ajax` 的參數寫法錯誤（資料要放在 `data`），失敗分支用了不存在的變數。

參考資料

- [重新認識 JavaScript: Day 18 Callback Function 與 IIFE](https://ithelp.ithome.com.tw/articles/10192739)
