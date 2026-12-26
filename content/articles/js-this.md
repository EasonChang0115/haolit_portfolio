---
title: JavaScript 函數的 this
date: 2019-05-20
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: this 指向誰，看的是函數怎麼被呼叫，不是它寫在哪裡。箭頭函數例外，它沿用定義時外層的 this。這篇把直接呼叫、方法、DOM 事件、new、bind / call / apply 和 class 裡常掉 this 的情況整理一次。
keyPoints:
  - "一般函數的 this 是在呼叫的當下決定的，跟它寫在哪個物件裡面沒有關係。"
  - "箭頭函數沒有自己的 this，它用的是定義時外層的 this，bind、call、apply 都改不動。"
  - "把方法拿出來當 callback 傳，this 就掉了。"
faq:
  - q: "this 到底指向誰？"
    a: "一般函數的 this 是在呼叫的當下決定的，跟它寫在哪個物件裡面沒有關係。"
  - q: "bind、call、apply 差在哪？"
    a: "call 和 apply 會立刻執行函數，差別只在參數是一個一個傳還是用陣列傳；bind 不執行，而是回傳一個 this 固定好的新函數。"
  - q: "什麼時候不要用箭頭函數？"
    a: "物件的方法和需要拿到事件元素的 DOM 監聽函數，不要用箭頭函數。"
legacyPath: /blogs/frontEnd/2019/20190520_1.html
---

寫 JavaScript 常常會用到 `this`，越寫越多之後，就會不知道它指到誰了。

先講結論：一般函數的 this 是在呼叫的當下決定的，跟它寫在哪個物件裡面沒有關係。同一個函數，換一種呼叫方式，`this` 就跟著換。箭頭函數是例外，後面再講。

所以看到 `this` 不要先找函數定義在哪，先找它是在哪一行、用什麼方式被呼叫的。大致上有這幾種：

1. 直接呼叫
2. 當物件的方法呼叫
3. DOM 事件的監聽函數
4. 用 `new` 當建構函數
5. 用 `bind`、`call`、`apply` 指定

## 直接呼叫

```js
function show() {
  console.log(this);
}

show(); // 瀏覽器的非嚴格模式下是 window
```

嚴格模式下，直接呼叫的 `this` 是 `undefined`：

```js
function showStrict() {
  'use strict';
  console.log(this);
}

showStrict(); // undefined
```

:::tip
ES module（`<script type="module">`、打包工具處理的 `import` / `export`）和 `class` 的內容本來就是嚴格模式。現在的專案幾乎都是這種，所以直接呼叫拿到 `undefined` 才是比較常遇到的狀況。
:::

## 當物件的方法呼叫

用 `物件.方法()` 呼叫時，`this` 是點前面那個物件。

```js
const father = {
  name: 'Eason',
  say() {
    console.log(`Hi! I am ${this.name}`);
  },
};

father.say(); // Hi! I am Eason
```

那把 `say` 拿出來存到變數再呼叫呢？

```js
'use strict';

const father = {
  name: 'Eason',
  say() {
    console.log(this);
  },
};

const say = father.say;
say(); // undefined
father.say(); // { name: 'Eason', say: [Function] }
```

還是同一個函數，但 `say()` 前面沒有點了，就回到直接呼叫的規則。

## DOM 事件的監聽函數

用 `addEventListener` 掛上去的一般函數，`this` 是掛監聽的那個元素，也就是 `event.currentTarget`。

```js
const element = document.getElementById('test');

element.addEventListener('click', function (event) {
  console.log(this === event.currentTarget); // true
  this.style.color = 'red';
});
```

注意它不一定是 `event.target`。點到按鈕裡面的 `<span>` 時，`target` 是 `span`，`this` 還是按鈕。

## 用 new 當建構函數

`new` 會先建立一個新物件，把 `this` 指向它，函數跑完後回傳這個物件。

```js
function Person(name, age) {
  this.name = name;
  this.age = age;
}

const jason = new Person('jason', 18);
console.log(jason); // Person { name: 'jason', age: 18 }
```

忘了寫 `new` 就變成直接呼叫：非嚴格模式會偷偷在全域長出 `name` 和 `age`，嚴格模式會直接丟 `TypeError`。用 `class` 的話，沒有 `new` 一定會報錯。

## 巢狀函數裡的 this

```js
const object = {
  func1: function () {
    console.log(this === object); // true

    const func2 = function () {
      console.log(this === object); // false
    };
    func2();
  },
};

object.func1();
```

`func1` 是用 `object.func1()` 呼叫的，所以 `this` 是 `object`。`func2` 是直接呼叫，它有自己的 `this`，不會繼承外面那一層。

以前的做法是先把外層的 `this` 存成變數（常見名稱是 `self`、`that`、`_this`），再靠 scope chain 拿到它：

```js
const user = {
  name: 'Eason',
  greetLater() {
    const self = this;
    setTimeout(function () {
      console.log(self.name);
    }, 100);
  },
};

user.greetLater(); // Eason
```

舊專案裡很常看到。現在直接用箭頭函數就好。

## bind、call、apply

只要是函數都有這三個方法，讓你自己指定 `this`。call 和 apply 會立刻執行函數，差別只在參數是一個一個傳還是用陣列傳；bind 不執行，而是回傳一個 this 固定好的新函數。

```js
const person = {
  firstName: 'Eason',
  lastName: 'Chang',
};

function greet(greeting, mark) {
  console.log(`${greeting}, ${this.firstName}${mark}`);
}

greet.call(person, 'Hi', '!'); // Hi, Eason!
greet.apply(person, ['Hello', '?']); // Hello, Eason?

const greetEason = greet.bind(person, 'Yo');
greetEason('.'); // Yo, Eason.
greetEason.call({ firstName: 'Amber' }, '~'); // Yo, Eason~
```

最後一行值得注意：`bind` 過的函數，之後再用 `call` 或 `apply` 也換不掉 `this`。唯一的例外是拿它去 `new`。

第一個參數傳 `null` 或 `undefined` 的話，非嚴格模式會換成全域物件，嚴格模式就照原樣。

### 借用別人的方法

```js
const person = {
  firstName: 'Eason',
  lastName: 'Chang',
  getFullName() {
    return `${this.firstName} ${this.lastName}`;
  },
};

const person2 = { firstName: 'Amber', lastName: 'Lin' };

console.log(person.getFullName.apply(person2)); // Amber Lin
```

屬性名稱要對得上。`person2` 如果寫成小寫的 `firstname`，印出來會是 `undefined undefined`，而且不會報錯。

### 用 bind 預先填參數

`bind` 第二個之後的參數會固定在新函數上，呼叫時傳的值接在後面。

```js
function multiply(a, b) {
  return a * b;
}

const double = multiply.bind(null, 2);
console.log(double(3)); // 6
```

這叫 partial application。很多文章（包括我原本這篇）把它叫做 currying，但 currying 指的是把多個參數的函數拆成一連串只吃一個參數的函數，兩件事不一樣。

## 箭頭函數的 this

箭頭函數沒有自己的 this，它用的是定義時外層的 this，bind、call、apply 都改不動。

差別在 `setTimeout` 裡面最明顯：

```js
const data = { name: 'data name' };

function originFunc() {
  setTimeout(function () {
    console.log(this?.name); // 不是 data name
  }, 100);
}

function arrowFunc() {
  setTimeout(() => {
    console.log(this.name); // data name
  }, 100);
}

originFunc.call(data);
arrowFunc.call(data);
```

`originFunc` 裡的 callback 是時間到了才被 `setTimeout` 呼叫，跟當初的 `call(data)` 已經沒有關係。瀏覽器裡它的 `this` 是 `window`（嚴格模式也一樣），Node.js 裡是那個 Timeout 物件。箭頭函數的 callback 沒有自己的 `this`，往外找到的就是 `arrowFunc` 的 `this`。

### 什麼時候不要用

物件的方法和需要拿到事件元素的 DOM 監聽函數，不要用箭頭函數。

```js
const counter = {
  count: 0,
  add: () => {
    console.log(this === counter); // false
  },
};

counter.add();
```

物件的 `{}` 不會產生新的 `this`，所以這個箭頭函數拿到的是更外層的 `this`。

## class 裡最常掉 this 的地方

把方法拿出來當 callback 傳，this 就掉了。

```js
class Counter {
  count = 0;

  add() {
    this.count += 1;
  }
}

const counter = new Counter();
const add = counter.add;
add(); // TypeError: Cannot read properties of undefined (reading 'count')
```

`button.addEventListener('click', counter.add)` 也是同樣的問題，只是那時 `this` 會是按鈕，不報錯但加錯地方。兩種解法：

```js
class Counter {
  count = 0;

  add() {
    this.count += 1;
  }

  addArrow = () => {
    this.count += 1;
  };
}

const counter = new Counter();

const bound = counter.add.bind(counter);
bound();

const arrow = counter.addArrow;
arrow();

console.log(counter.count); // 2
```

`bind` 的寫法，方法仍然在 prototype 上。箭頭函數的 class field 寫起來短，代價是每個 instance 都有一份自己的函數。

下次 `this` 不如預期，照這個順序看：是不是箭頭函數？有沒有 `new`？有沒有被 `bind`、`call`、`apply` 指定？呼叫時前面有沒有點？都沒有，就是直接呼叫。

訂正說明（2026-12-26）：修正了建構函數沒有賦值、`apply` 借用方法的屬性大小寫、`setTimeout` 範例的輸出結果，以及把 partial application 稱為 currying 的地方。

參考資料：

1. [MDN：this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)
2. [MDN：Function.prototype.bind()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind)
3. [MDN：箭頭函數](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)
4. [克服 JavaScript（Udemy 課程）](https://www.udemy.com/javascriptjs/learn/v4/content)
5. [Understanding the "this" keyword, call, apply, and bind](https://tylermcginnis.com/this-keyword-call-apply-bind-javascript/)
