---
title: JavaScript 執行環境與詞彙環境
date: 2019-05-14
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 變數為什麼可以先用再宣告？函式裡找不到的變數去哪裡找？從執行環境、呼叫堆疊、hoisting 到 scope chain 一次看完。
keyPoints:
  - "hoisting 只發生在宣告，賦值不會跟著提前。"
  - "函式往哪裡找變數，看的是它寫在哪裡，不是在哪裡被呼叫。"
faq:
  - q: "let 和 const 有沒有 hoisting？"
    a: "`let` 和 `const` 有 hoisting，但在宣告那一行執行之前不能存取，這段期間叫暫時性死區（Temporal Dead Zone）。"
legacyPath: /blogs/frontEnd/2019/20190514_1.html
---

下面這段程式，`b()` 寫在函式定義前面、`a` 還沒宣告就拿來印，居然不會壞：

```javascript
b(); // I am b
console.log(a); // undefined

var a = 'hello world';
function b() {
  console.log('I am b');
}
```

要解釋它，得先知道 JavaScript 引擎跑程式前做了什麼。

## 詞彙環境與執行環境

**詞彙環境（lexical environment）** 講的是「程式寫在哪裡」。一個變數或函式宣告在哪個區塊裡，決定了誰看得到它。

**執行環境（execution context）** 是引擎用來管理「正在執行的那段程式」的包裝。程式一開始會建立全域執行環境，瀏覽器裡同時有全域物件 `window` 和 `this`。之後每呼叫一次函式，就再建立一個。

## 呼叫堆疊

JavaScript 在一條執行緒上跑你的程式，一次做一件事。

```javascript
function b() {
  console.log('in b');
}
function a() {
  b();
  console.log('back in a');
}
a();
// in b
// back in a
```

呼叫 `a()` 建立 a 的執行環境疊到最上面，`a` 裡呼叫 `b()` 再疊一層。最上面那個才是正在執行的，做完就拿掉，回到下面那層。

![呼叫堆疊示意圖：由下而上是全域、a()、b() 的執行環境，後進先出](/images/posts/js-execution-context/01.svg)

## 那非同步呢？

按鈕點擊、計時器、網路請求，等待的部分是瀏覽器在做，跟你的 JavaScript 同時進行。事情完成後，回呼函式會排進佇列，<span class="emphasis">等呼叫堆疊清空</span>才輪到它。

```javascript
setTimeout(() => console.log('timer'), 0);

const end = Date.now() + 100;
while (Date.now() < end) {} // 霸佔主執行緒

console.log('finished');
// finished
// timer
```

設 0 毫秒也一樣要排隊。點擊事件同理：迴圈還在轉的時候點下去，要等它轉完才會反應。所以長時間的運算會讓整個畫面卡住。Promise 的回呼排在另一個優先的佇列（microtask），細節可以看 [MDN 的事件迴圈說明](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)。

## Hoisting

執行環境建立時，引擎會先把裡面的宣告登記好，才開始一行一行跑。hoisting 只發生在宣告，賦值不會跟著提前。

- 函式宣告：整個函式先準備好，所以可以先呼叫。
- `var`：先登記名字，值是 `undefined`，跑到 `=` 那行才賦值。

所以開頭那段可以想像成（只是想像，程式碼沒有真的搬家）：

```javascript
function b() {
  console.log('I am b');
}
var a;
b();
console.log(a); // undefined
a = 'hello world';
```

如果把函式存進變數，那它跟著 `var` 的規則走：

```javascript
b(); // TypeError: b is not a function
var b = function () {
  console.log('I am b');
};
```

這時候 `b` 還是 `undefined`，拿 `undefined` 來呼叫就丟 `TypeError`。

## let、const 與暫時性死區

```javascript
console.log(a); // ReferenceError: Cannot access 'a' before initialization
let a = 1;
```

`let` 和 `const` 有 hoisting，但在宣告那一行執行之前不能存取，這段期間叫暫時性死區（Temporal Dead Zone）。它們還是區塊作用域（`if`、`for` 的大括號就是邊界），`const` 之後不能重新指派。錯誤訊息和「根本沒宣告」的 `x is not defined` 不一樣，可以拿來分辨是哪種問題。

## `undefined` 和 not defined

```javascript
var a;
console.log(a); // undefined
console.log(b); // ReferenceError: b is not defined
```

`undefined` 是一個真的存在的值，代表宣告了還沒給東西；not defined 是連宣告都沒有。想表示「刻意清空」就用 `null`，把 `undefined` 留給系統，這樣看到的人分得出來是誰給的。

## Scope chain

```javascript
function b() {
  console.log(myVar);
}
function a() {
  var myVar = 2;
  b();
}
var myVar = 1;
a(); // 1
```

印出 1 不是 2。`b` 裡面沒有 `myVar`，就往外層找，而函式往哪裡找變數，看的是它寫在哪裡，不是在哪裡被呼叫。`b` 寫在全域，外層就是全域。

把 `b` 搬進 `a` 裡面就不一樣了：

```javascript
function a() {
  function b() {
    console.log(myVar);
  }
  var myVar = 2;
  b();
}
var myVar = 1;
a(); // 2
b(); // ReferenceError: b is not defined
```

`b` 現在只存在 `a` 裡面，外面叫不到。這種「函式記得自己寫在哪裡」的特性，就是[閉包](/articles/js-iife-and-closure#closures-閉包)的基礎。

---

訂正：舊版說 JavaScript 的非同步是「假的」，其實瀏覽器的等待是真的同時進行，只有回呼要排隊執行。

參考資料

- Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)
