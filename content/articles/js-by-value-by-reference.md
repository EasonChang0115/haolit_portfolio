---
title: JavaScript 傳值與傳址、函式參數
date: 2019-05-16
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 為什麼改了 b，a 也跟著變？整理原始型別和物件在指派、傳參數時的差別，順便看 this、arguments 和 rest 參數。
keyPoints:
  - "原始型別指派時是複製值，物件指派時是兩個變數指向同一個物件。"
  - "在函式裡改物件的屬性，外面看得到；把參數重新指派成別的物件，外面不受影響。"
faq:
  - q: "JavaScript 的物件是傳址（call by reference）嗎？"
    a: "實際上傳進去的是「指向物件的那個值」的複本，常叫做 call by sharing。"
legacyPath: /blogs/frontEnd/2019/20190516_1.html
---

改了 `b`，結果 `a` 也跟著變，第一次遇到一定很傻眼。這跟值是原始型別還是物件有關。

## 原始型別：複製值

```javascript
let a = 3;
let b = a;
b = 4;
console.log(a, b); // 3 4
```

![示意圖：b = a 之後，a 和 b 各自有一份原始型別的值](/images/posts/js-by-value-by-reference/01.svg)

`b = a` 是把 `a` 的值複製一份給 `b`，之後各走各的。

## 物件：指向同一個

```javascript
const a = { name: 'jason' };
const b = a;
b.name = 'Eason'; // 改物件本身（mutate）
console.log(a.name); // Eason
```

![示意圖：b = a 之後，a 和 b 指向同一個物件](/images/posts/js-by-value-by-reference/02.svg)

<span class="emphasis">沒有新的物件被建立</span>，兩個變數指向同一個。原始型別指派時是複製值，物件指派時是兩個變數指向同一個物件。

## 傳進函式呢？

常聽到的說法是「物件是 call by reference」，我以前筆記也這樣寫。但看這個：

```javascript
function change(obj) {
  obj.name = 'sherry';
}
function replace(obj) {
  obj = { name: 'jack' };
}

const a = { name: 'jason' };
change(a);
console.log(a.name); // sherry
replace(a);
console.log(a.name); // sherry，不是 jack
```

如果真的是傳址，`replace` 應該要把外面的 `a` 換掉。實際上傳進去的是「指向物件的那個值」的複本，常叫做 call by sharing。所以在函式裡改物件的屬性，外面看得到；把參數重新指派成別的物件，外面不受影響。

不想讓函式改到原本的物件，就傳複本進去：`structuredClone(a)` 是深複製，`{ ...a }` 只複製第一層。

## 順便看 `this`

函式執行時會拿到一個 `this`，它指向誰要看函式**怎麼被呼叫**。這裡有個經典的坑：在物件方法裡又宣告一個函式。

```javascript
const c = {
  name: 'jason',
  log() {
    this.name = 'Eason';

    const setName = function (newName) {
      this.name = newName;
    };
    setName('my new name');
    console.log(this.name);
  },
};
c.log(); // Eason
```

`setName` 是直接呼叫的，前面沒有 `xxx.`，所以它的 `this` 不是 `c`。非嚴格模式下會是全域物件（偷偷多了一個全域變數），嚴格模式下是 `undefined`，直接丟錯。

舊解法是 `const self = this`，現在用箭頭函式就好，它沒有自己的 `this`，會沿用外層的：

```javascript
const c = {
  name: 'jason',
  log() {
    const setName = (newName) => {
      this.name = newName;
    };
    setName('my new name');
    console.log(this.name);
  },
};
c.log(); // my new name
```

`this` 的規則另外寫在 [JavaScript 函式的 this](/articles/js-this)。

## 陣列可以混放

動態型別，所以同一個陣列裡什麼都能放：

```javascript
const arr = [1, false, { name: 'jason' }, (name) => console.log('hi ' + name)];
arr[3](arr[2].name); // hi jason
```

能這樣寫不代表該這樣寫，看的人會想揍你。

## 參數、`arguments` 和 rest 參數

呼叫時少給參數不會報錯，沒給到的是 `undefined`，可以設預設值：

```javascript
function greet(firstName, lastName, language = 'english') {
  console.log(firstName, lastName, language);
}
greet('jason'); // jason undefined english
```

一般函式裡還有個特殊的 `arguments`，裝著所有傳進來的參數。它長得像陣列但不是陣列，沒有 `map` 那些方法，箭頭函式裡也沒有它。

```javascript
function count() {
  console.log(arguments.length, Array.isArray(arguments));
}
count('jason', 'chang', 'Tw'); // 3 false
```

現在比較好的做法是 rest 參數，用 `...` 把剩下的參數收成真正的陣列：

```javascript
function greet(firstName, ...others) {
  console.log(firstName, others);
}
greet('jason', 'chang', 'Tw'); // jason [ 'chang', 'Tw' ]
```

同樣是三個點，寫在參數定義是「收起來」（rest），寫在呼叫端或陣列裡是「展開」（spread）。

---

訂正：物件傳參數不是嚴格意義的傳址；舊版把 rest 參數寫成 spread。

筆記整理自 Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)。
