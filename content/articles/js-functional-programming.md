---
title: JavaScript Functional Programming
date: 2019-05-24
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 用一個個小函式把問題拆開再組起來。從把陣列乘以 2 開始，看高階函式、bind、pure function 和副作用。
keyPoints:
  - "傳入相同的參數一定得到相同的結果，而且不產生副作用，這就是 pure function。"
  - "函式盡量不要改傳進來的資料，回傳一份新的。"
faq:
  - q: "console.log 算副作用嗎？"
    a: "算。它做了回傳值以外的事。"
legacyPath: /blogs/frontEnd/2019/20190524_1.html
---

Functional Programming 是一種寫程式的方式：用函式解決一個個小問題，再組合起來。很像以前算數學套公式，一步一步推。JavaScript 的函式是一等公民，可以傳來傳去，所以很適合這樣寫。它和 OOP 不衝突，可以混著用。React 的函式元件就受它很大的影響。

## 從「陣列乘以 2」開始

一般我們會這樣做：

```javascript
const arr1 = [1, 2, 3];
const arr2 = [];
for (let i = 0; i < arr1.length; i++) {
  arr2.push(arr1[i] * 2);
}
console.log(arr2); // [ 2, 4, 6 ]
```

能不能把「走過陣列」和「每個元素要做什麼」分開？

```javascript
function mapForEach(arr, fn) {
  const result = [];
  for (const item of arr) {
    result.push(fn(item));
  }
  return result;
}

const arr1 = [1, 2, 3];
console.log(mapForEach(arr1, (item) => item * 2)); // [ 2, 4, 6 ]
console.log(mapForEach(arr1, (item) => item > 2)); // [ false, false, true ]
```

迴圈只寫一次，要做什麼用參數傳進去。這種收函式或回傳函式的函式叫高階函式。其實這就是內建的 `Array.prototype.map`，[陣列處理](/articles/js-array-methods)那篇有其他幾個。

## 固定一部分參數

假設比較函式要兩個參數：上限和元素。但 `mapForEach` 只會給元素。可以用 `bind` 先把第一個參數固定住：

```javascript
const isOver = (limit, item) => item > limit;

console.log([1, 2, 3].map(isOver.bind(null, 1))); // [ false, true, true ]
```

`bind` 第一個參數是 `this`，這裡用不到。或是讓函式回傳函式，讀起來更清楚：

```javascript
const isOver = (limit) => (item) => item > limit;

console.log([1, 2, 3].map(isOver(1))); // [ false, true, true ]
```

順帶一個坑：`map` 會傳三個參數給 callback，所以 `['1', '2', '3'].map(parseInt)` 得到的是 `[1, NaN, NaN]`，索引被 `parseInt` 當成進位基數了。

## Pure Function

傳入相同的參數一定得到相同的結果，而且不產生副作用，這就是 pure function。好處是好測試：給輸入、檢查輸出，就這樣。

```javascript
const array = [1, 2, 3, 4];

console.log(array.slice(0, 3)); // [ 1, 2, 3 ]
console.log(array.slice(0, 3)); // [ 1, 2, 3 ]

console.log(array.splice(0, 3)); // [ 1, 2, 3 ]
console.log(array.splice(0, 3)); // [ 4 ]
```

`slice` 回傳新陣列、不動原本的；`splice` 會改原陣列，同樣的呼叫第二次結果就不一樣。

依賴外面的狀態也不 pure：

```javascript
let called = false;
function calc(a, b) {
  if (!called) {
    called = true;
    return a + b;
  }
  return a * b;
}
console.log(calc(4, 3)); // 7
console.log(calc(4, 3)); // 12
```

這種函式很難除錯，因為你得先知道它之前被叫過幾次。

## 副作用

函式做了回傳值以外的事就是副作用：改全域變數、改傳進來的參數、讀寫檔案、發 HTTP 請求、操作 DOM。`console.log` 算副作用嗎？算。它做了回傳值以外的事。

一個完全沒有副作用的程式什麼事都做不了。比較實際的目標是把副作用集中在少數幾個地方，其他都寫成 pure function。函式盡量不要改傳進來的資料，回傳一份新的。

## 函式庫

[Underscore](https://underscorejs.org/) 和 [Lodash](https://lodash.com/) 裡有很多這類工具函式。以前它們都用 IIFE 包住自己，避免污染全域。現在很多功能語言本身就有了，需要 `debounce`、`cloneDeep` 之類的再找它們。

---

訂正：舊版第一段迴圈用了不存在的 `arr`。

參考資料

- Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)
- [保哥：Functional Programming in JavaScript](https://blog.miniasp.com/post/2016/12/10/Functional-Programming-in-JavaScript)
- [IT 邦幫忙](https://ithelp.ithome.com.tw/articles/10186465)
- [談談 JavaScript 那些常見的 Functional Programming](https://medium.com/@as790726/%E8%AB%87%E8%AB%87-javascript-%E9%82%A3%E4%BA%9B%E5%B8%B8%E8%A6%8B%E7%9A%84-functional-programming-%E7%9A%84%E6%A6%82%E5%BF%B5%E5%B8%B6%E4%BE%86%E4%BA%86%E6%80%8E%E6%A8%A3%E7%9A%84%E5%A5%BD%E8%99%95-82892ad20c39)
