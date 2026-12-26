---
title: JavaScript 原型鍊與繼承
date: 2019-05-27
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: JavaScript 的繼承不是複製，是沿著原型鏈往上找。這篇分清楚 prototype 和 __proto__，看 new、instanceof、for...in、Object.create 各做了什麼。
keyPoints:
  - "JavaScript 讀一個屬性時，物件自己沒有就沿著原型鏈往上找，直到原型是 null 為止。"
  - "函式的 prototype 屬性是給 new 建出來的物件用的，跟函式自己的原型不是同一個。"
  - "ES6 的 class 是語法糖，底下仍然是原型鏈。"
faq:
  - q: "__proto__ 和 prototype 差在哪？"
    a: "__proto__ 是一個物件指向自己原型的連結，prototype 是函式上的屬性，會成為它用 new 建出的物件的原型。"
  - q: "Object.create(null) 有什麼用？"
    a: "它建出沒有任何原型的物件，拿來當字典時不會撞到 toString 這類繼承來的屬性。"
legacyPath: /blogs/frontEnd/2019/20190527_1.html
---

剛開始接觸 JavaScript 時很少用到繼承或 `new`，頂多操作一下 DOM。後來工作越來越複雜，常常要自己寫物件，才慢慢理解底層怎麼運作。ES6 有了 `class`，可以用 Java、C++ 那種想法寫繼承，但萬變不離其宗，ES6 的 class 是語法糖，底下仍然是原型鏈。看懂它，除錯和理解 `this` 都會輕鬆很多。

## 原型鏈

其他語言的繼承（classical inheritance）是照著類別的藍圖做出實例。JavaScript 用的是原型繼承（prototypal inheritance）：物件背後連著另一個物件，功能沒有複製過來，是「委託」給它。

每個物件都有一個內部的原型連結，規格裡寫成 `[[Prototype]]`。要讀它用 `Object.getPrototypeOf(obj)`，舊寫法是 `obj.__proto__`。JavaScript 讀一個屬性時，物件自己沒有就沿著原型鏈往上找，直到原型是 `null` 為止。

```javascript
function Person(first, last) {
  this.first = first
  this.last = last
}

const person1 = new Person('Eason', 'Chang')

console.log(Object.getPrototypeOf(person1) === Person.prototype) // true
console.log(Object.getPrototypeOf(Person.prototype) === Object.prototype) // true
console.log(Object.getPrototypeOf(Object.prototype)) // null
```

![原型鏈圖：person1 連到 Person.prototype，再連到 Object.prototype，最後是 null](/images/posts/js-prototype-inheritance/01.svg)

呼叫 `person1.valueOf()` 時：

1. `person1` 自己有 `valueOf` 嗎？沒有。
2. `Person.prototype` 有嗎？沒有。
3. `Object.prototype` 有，呼叫它。

函式的 `prototype` 屬性是給 `new` 建出來的物件用的，跟函式自己的原型不是同一個。`Person` 本身也是物件，它的原型是 `Function.prototype`。一般物件（像 `person1`）沒有 `prototype` 屬性。

## new 做了什麼

1. 建一個空物件。
2. 把它的原型指到 `Person.prototype`。
3. 執行 `Person`，`this` 指向這個新物件。
4. 回傳它。除非函式自己回傳了另一個物件。

```javascript
function Weird() {
  this.name = 'jason'
  return { type: 'other' }
}
console.log(new Weird()) // { type: 'other' }
```

回傳原始值（字串、數字）則會被忽略。忘了寫 `new`，它就只是一般的函式呼叫。箭頭函式沒有 `prototype`，不能拿來 `new`。

## 共享屬性

掛在原型上的東西，所有實例都看得到，改了也是大家一起變：

```javascript
Person.prototype.role = 'guest'
const person2 = new Person('Jason', 'Hao')

console.log(person1.role, person2.role) // guest guest
Person.prototype.role = 'member'
console.log(person1.role, person2.role) // member member

person1.role = 'admin' // 寫入是寫在自己身上，蓋住原型的
console.log(person1.role, person2.role) // admin member
```

讀取會往上找，寫入一般只寫自己。所以方法放原型很省，資料通常放在實例上。

也可以直接換掉某個物件的原型，但真的不要在專案裡這樣做，效能差又難追：

```javascript
const base = {
  lastname: 'Default',
  getFullName() {
    return this.firstname + ' ' + this.lastname
  },
}
const jane = { firstname: 'jane' }
Object.setPrototypeOf(jane, base)
console.log(jane.getFullName()) // jane Default
```

## 檢查工具

```javascript
console.log(Object.hasOwn(person1, 'first')) // true，自己的
console.log('toString' in person1) // true，原型鏈上找得到就算
console.log(Object.hasOwn(person1, 'toString')) // false
console.log(person1 instanceof Person) // true
console.log(person1 instanceof Object) // true
```

`instanceof` 看的是右邊函式的 `prototype` 有沒有出現在左邊物件的原型鏈上。`Object.hasOwn` 是 `hasOwnProperty` 的新寫法。

`for...in` 會連原型鏈上可列舉的屬性一起走過：

```javascript
const counts = []
for (const key in person2) counts.push(key)
console.log(counts) // [ 'first', 'last', 'role' ]
console.log(Object.keys(person2)) // [ 'first', 'last' ]
```

只要自己的屬性就用 `Object.keys`。

## Object.create

建一個新物件，並指定它的原型：

```javascript
const greeter = {
  name: 'Eason',
  sayHi() {
    console.log('Hi! I am ' + this.name)
  },
}

const a = Object.create(greeter)
a.sayHi() // Hi! I am Eason

const b = Object.create(greeter, { name: { value: 'Amber' } })
b.sayHi() // Hi! I am Amber
```

第二個參數是屬性描述器，和 `Object.defineProperties` 的格式一樣：

| 設定 | 意思 | 預設 |
| --- | --- | --- |
| `value` | 屬性的值 | `undefined` |
| `writable` | 能不能改值 | `false` |
| `enumerable` | `for...in`、`Object.keys` 看不看得到 | `false` |
| `configurable` | 能不能刪除或重新定義 | `false` |
| `get` / `set` | 讀寫時執行的函式，不能和 `value`、`writable` 同時用 | `undefined` |

注意預設全是 `false`。改一個不可寫的屬性，非嚴格模式下默默沒反應，嚴格模式（包括 ES modules 和 class 內部）會丟 `TypeError`。

### Object.create(null)

常在函式庫原始碼裡看到：

```javascript
const dict = Object.create(null)
console.log(dict.toString) // undefined
console.log({}.toString) // [Function: toString]
```

它建出沒有任何原型的物件，拿來當字典時不會撞到 `toString` 這類繼承來的屬性。現在這種用途多半直接用 `Map`。

## class 寫法

```javascript
class Animal {
  constructor(name) {
    this.name = name
  }
  speak() {
    console.log(`${this.name} 發出聲音`)
  }
}
class Dog extends Animal {
  speak() {
    super.speak()
    console.log('汪')
  }
}

new Dog('小黑').speak()
console.log(Object.hasOwn(Dog.prototype, 'speak')) // true
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype) // true
```

方法掛在 `prototype` 上，`extends` 就是幫你把原型鏈接好。其他建立物件的寫法整理在[建立物件的幾種方式]。

---
訂正：舊版說所有物件都有 prototype 屬性；示範程式有語法錯誤和拼錯的 console。

筆記整理自 Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/)與 MDN。

[建立物件的幾種方式]: /articles/js-creating-objects
