---
title: JavaScript 函式多載、IIFE 與 Closure
date: 2019-05-18
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: JavaScript 沒有函式多載，那要怎麼依參數做不同的事？IIFE 為什麼到處都是？閉包又為什麼讓迴圈裡的函式全印出 3？
keyPoints:
  - "JavaScript 沒有函式多載，同名函式後面的會蓋掉前面的。"
  - "即使外部函式已經執行完，內部建立的函式仍然拿得到它的變數。"
faq:
  - q: "迴圈裡用 var 建立函式，為什麼全部印出同一個值？"
    a: "三個函式記住的是同一個變數 i，不是當下的值，等到呼叫時 i 早就跑到 3 了。"
legacyPath: /blogs/frontEnd/2019/20190518_1.html
---

## 函式多載

像 C++、Java 這類語言，可以用同一個函式名稱，依參數數量或型別執行不同版本。JavaScript 沒有函式多載，同名函式後面的會蓋掉前面的。

但函式是一等公民，繞一下還是做得到。最簡單的是多傳一個參數，再包成兩個好叫的名字：

```javascript
function greet(first, last, lang) {
  const hello = lang === 'tw' ? '你好' : 'Hello';
  console.log(`${hello} ${first} ${last}`);
}
const greetEng = (first, last) => greet(first, last, 'en');
const greetTw = (first, last) => greet(first, last, 'tw');

greetEng('Jason', 'Chang'); // Hello Jason Chang
greetTw('Jason', 'Chang'); // 你好 Jason Chang
```

也可以看參數有幾個：

```javascript
function overload(...args) {
  switch (args.length) {
    case 1:
      return '一個參數';
    case 2:
      return '兩個參數';
    default:
      return '其他';
  }
}
console.log(overload(1)); // 一個參數
console.log(overload(1, 2)); // 兩個參數
```

參數組合一多，這個 `switch` 就會很難看。

### John Resig 的 `addMethod`

下面這招出自 jQuery 作者 John Resig 的《Secrets of the JavaScript Ninja》，我覺得想得出來的人真的很厲害。

```javascript
function addMethod(object, name, fn) {
  const old = object[name];
  object[name] = function (...args) {
    if (fn.length === args.length) {
      return fn.apply(this, args);
    }
    if (typeof old === 'function') {
      return old.apply(this, args);
    }
  };
}

const people = {
  values: ['jason chang', 'eason chang', 'jason hao', 'amber chu'],
};

addMethod(people, 'find', function () {
  return this.values;
});
addMethod(people, 'find', function (firstName) {
  return this.values.filter((v) => v.startsWith(firstName + ' '));
});
addMethod(people, 'find', function (firstName, lastName) {
  return this.values.filter((v) => v === `${firstName} ${lastName}`);
});

console.log(people.find().length); // 4
console.log(people.find('jason')); // [ 'jason chang', 'jason hao' ]
console.log(people.find('amber', 'chu')); // [ 'amber chu' ]
```

每呼叫一次 `addMethod`，就做一個新函式蓋掉 `people.find`，而新函式記得兩樣東西：這次的 `fn`，以及被蓋掉的 `old`。呼叫 `find` 時先問最後加的那個「參數數量對嗎」，不對就交給 `old`，一路往回傳。能記得這兩樣東西，靠的就是下面的閉包。

## IIFE

IIFE（Immediately Invoked Function Expression）就是建立函式後馬上執行：

```javascript
(function (name) {
  const greeting = 'hello';
  console.log(greeting + ' ' + name); // hello jason
})('jason');

console.log(typeof greeting); // undefined
```

外面那層括號是告訴 JavaScript：這是表達式，不是函式宣告。裡面宣告的變數不會跑到全域。

以前沒有模組，一頁載十個 script 全部共用全域，撞名是家常便飯，所以函式庫幾乎都用 IIFE 包起來。常看到開頭多一個 `;`，是怕前一支檔案結尾沒寫分號，兩段黏在一起。現在用 ES modules 或打包工具，自己寫的程式很少需要手動包了。

## Closures 閉包

```javascript
function greet(whatToSay) {
  return function (name) {
    console.log(whatToSay + ' ' + name);
  };
}

const sayHi = greet('hi');
sayHi('Tony'); // hi Tony
```

`greet('hi')` 早就執行完了，`sayHi` 卻還讀得到 `whatToSay`。即使外部函式已經執行完，內部建立的函式仍然拿得到它的變數。函式像是把寫它的地方的變數一起打包帶走，這就是閉包。

### 經典考題

```javascript
function buildFunctions() {
  var arr = [];
  for (var i = 0; i < 3; i++) {
    arr.push(function () {
      console.log(i);
    });
  }
  return arr;
}

const fs = buildFunctions();
fs[0]();
fs[1]();
fs[2]();
```

會印出什麼？……答案是 3、3、3。

`push` 的時候函式沒有執行。三個函式記住的是同一個變數 `i`，不是當下的值，等到呼叫時 `i` 早就跑到 3 了。

![示意圖：用 var 時三個函式指向同一個 i = 3；用 let 時各自指向 0、1、2](/images/posts/js-iife-and-closure/01.svg)

想印出 0、1、2，把 `var` 改成 `let` 就好，`let` 每一圈都是一個新的 `i`。ES6 以前的解法是用 IIFE 把當下的值固定住：

```javascript
function buildFunctions() {
  var arr = [];
  for (var i = 0; i < 3; i++) {
    arr.push(
      (function (j) {
        return function () {
          console.log(j);
        };
      })(i),
    );
  }
  return arr;
}

buildFunctions().forEach((fn) => fn()); // 0 1 2
```

### Function factory

利用閉包先把某個設定固定下來，做出一系列函式：

```javascript
function makeGreeting(lang) {
  return function (first, last) {
    const hello = lang === 'es' ? 'hola' : 'hello';
    console.log(`${hello} ${first} ${last}`);
  };
}

const greetEnglish = makeGreeting('en');
const greetSpanish = makeGreeting('es');

greetEnglish('Jason', 'Chang'); // hello Jason Chang
greetSpanish('Eason', 'Hao'); // hola Eason Hao
```

兩次呼叫是兩個執行環境，所以兩個函式各自帶著自己的 `lang`。

### 其實你天天在用

```javascript
function sayHiLater() {
  const greeting = 'hi';
  setTimeout(function () {
    console.log(greeting);
  }, 100);
}
sayHiLater(); // 稍後印出 hi
```

傳給 `setTimeout` 的 callback 在 `sayHiLater` 結束後才執行，還是拿得到 `greeting`。事件監聽、React 的 hooks 也都靠這個。反過來說，閉包抓著的東西不會被回收，長住的 listener 抓著大物件就是[記憶體洩漏](/articles/js-memory-leaks)的來源之一。

---

訂正：舊版考題寫成要輸出 1、2、3（應為 0、1、2），`switch (arguments.length === 1)` 的寫法永遠比不到任何 `case`。

參考資料

- Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)
- [函数重载](https://www.cnblogs.com/yugege/p/5539020.html)
