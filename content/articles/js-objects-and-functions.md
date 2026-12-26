---
title: JavaScript 物件與函式
date: 2019-05-14
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 物件怎麼建、怎麼取值，為什麼說函式也是物件，以及函式宣告和函式表達式的差別。
keyPoints:
  - "物件就是一堆「鍵 - 值」（key - value）的組合。"
  - "函式也是一種物件，一樣可以有屬性，只是多了可以被呼叫的能力。"
faq:
  - q: "函式宣告和函式表達式差在哪裡？"
    a: "函式宣告會整個被提前準備好，可以先呼叫；函式表達式要執行到指派那一行才有值。"
legacyPath: /blogs/frontEnd/2019/20190514_3.html
---

## 物件與兩種取值方式

物件就是一堆「鍵 - 值」（key - value）的組合。值可以是原始型別，也可以是另一個物件，或是函式（這時叫方法）。

最常用的建立方式是物件字面值，大括號直接寫：

```javascript
const jason = {
  firstName: 'Jason',
  address: {
    city: 'Taipei',
  },
  sayHi() {
    console.log('hi');
  },
};

console.log(jason.firstName); // Jason
console.log(jason['address']['city']); // Taipei
jason.sayHi(); // hi

const key = 'firstName';
console.log(jason[key]); // Jason
console.log(jason.key); // undefined
```

平常用 `.` 就好。鍵的名字放在變數裡、或是名字含有空白和 `-` 的時候，才需要 `[]`。上面最後兩行是新手常搞混的地方。

`new Object()` 也可以建物件，但沒什麼理由這樣寫。

## 用物件當命名空間

```javascript
var greet = 'hello';
var greet = 'hola';
console.log(greet); // hola
```

同名就蓋掉了。JavaScript 沒有 namespace 語法，以前的做法是包一層物件：

```javascript
const english = { greet: 'hello' };
const spanish = { greet: 'hola' };
console.log(english.greet, spanish.greet); // hello hola
```

現在有 ES modules，每個檔案自己就是一個作用域，這招需求少很多了。

## JSON 長得像物件，但它是字串

網路傳資料以前常用 XML：

```xml
<object>
  <name>Jason</name>
  <isProgrammer>true</isProgrammer>
</object>
```

每個欄位名稱要寫兩次，很浪費。JSON 省掉了這些，語法來自物件字面值，但規則嚴格很多：key 一定要雙引號，不能放函式、`undefined`，也不能有結尾逗號。

```javascript
const text = JSON.stringify({ name: 'Jason', isProgrammer: true, sayHi() {} });
console.log(text); // {"name":"Jason","isProgrammer":true}
console.log(JSON.parse(text).name); // Jason
```

注意 `sayHi` 不見了。

## 函式也是物件

常聽到函式是「一等公民」，意思是別的值能做的事它都能做：指派給變數、當參數傳、當回傳值、掛屬性。

```javascript
function greet() {
  console.log('hi');
}
greet.language = 'english';

console.log(greet.name); // greet
console.log(greet.language); // english
greet(); // hi
```

函式也是一種物件，一樣可以有屬性，只是多了可以被呼叫的能力。

![示意圖：變數 greet 指向一個函式物件，裡面有 name、程式碼和自訂的 language 屬性](/images/posts/js-objects-and-functions/01.svg)

```javascript
function run(fn) {
  fn();
}
run(function () {
  console.log('hi');
}); // hi
```

回呼函式就是這麼回事。

## 表達式和陳述式

**表達式（expression）** 是會算出一個值的程式，像 `1 + 2`、`a = 3`、`fn()`。**陳述式（statement）** 是做一件事、本身沒有值的程式，像 `if`、`for`。

所以 `var a = if (x) {}` 不是得到 `undefined`，是直接 `SyntaxError`。要在指派時做判斷，用三元運算子 `x ? y : z`。

函式兩種寫法都有。函式宣告會整個被提前準備好，可以先呼叫；函式表達式要執行到指派那一行才有值。

```javascript
greet(); // hi

function greet() {
  console.log('hi');
}

const anonymousGreet = function () {
  console.log('hello');
};
console.log(anonymousGreet.name); // anonymousGreet
```

右邊那個函式寫的時候沒有名字，但引擎會拿變數名當它的 `name`，除錯時看堆疊比較好認。

考題來了，這樣會發生什麼事？

```javascript
later();
var later = function () {
  console.log('hi');
};
```

答案是 `TypeError: later is not a function`。`var later` 先被登記成 `undefined`，呼叫的時候還沒指派。換成 `const` 會是 `ReferenceError`。詳細原因在[執行環境那篇](/articles/js-execution-context)。

---

訂正：匿名函式表達式指派給變數後是有 `name` 的；`if` 不能放在指派右邊。

參考資料

- Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)
- [pjchender 的筆記：函式就是物件](https://pjchender.blogspot.com/2016/03/javascriptfunctionobjects.html)
