---
title: JavaScript 建立物件的方式
date: 2019-06-03
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 物件字面值、工廠函式、建構函式、原型，到 ES6 class。每一種解決了前一種的什麼問題，以及 class 底下其實還是原型。
keyPoints:
  - "把方法掛在原型上，所有實例共用同一個函式。"
  - "class 不是改用類別為基礎的物件導向，底下仍然是原型。"
faq:
  - q: "class 一定要寫 constructor 嗎？"
    a: "`constructor` 不寫也可以，會有預設的。"
legacyPath: /blogs/frontEnd/2019/20190603_1.html
---

JavaScript 可以用 OOP 的概念寫程式，但它的「類別」和其他語言不太一樣，底下是原型鏈。這篇整理幾種常見的建立物件方式。

## 物件字面值

```javascript
const person = {
  name: 'Eason',
  sayHi() {
    console.log('Hi! I am ' + this.name);
  },
};
person.sayHi(); // Hi! I am Eason
```

最直覺，有什麼屬性一眼看完。要大量建立就不行了。

## 工廠函式

```javascript
function createPerson(name, job) {
  return {
    name,
    job,
    sayHi() {
      console.log('Hi! I am ' + this.name);
    },
  };
}
const amber = createPerson('Amber', 'Nurse');
amber.sayHi(); // Hi! I am Amber
console.log(Object.getPrototypeOf(amber) === Object.prototype); // true
```

送參數進去、拿新物件出來。缺點是原型都是 `Object.prototype`，沒辦法用 `instanceof` 判斷它是哪一種。

## 建構函式

用 `new` 呼叫一個函式時，會發生四件事：

1. 建立一個新物件。
2. 這個新物件的原型指向函式的 `prototype`。
3. 執行函式，`this` 是新物件。
4. 回傳新物件（除非函式自己回傳了另一個物件）。

```javascript
function Person(name) {
  this.name = name;
  this.sayHi = function () {
    console.log('Hi! I am ' + this.name);
  };
}
const amber = new Person('Amber');
const eason = new Person('Eason');

console.log(amber instanceof Person); // true
console.log(amber.sayHi === eason.sayHi); // false
```

可以辨認型別了，但每個實例都拿到一份新的 `sayHi`，浪費記憶體。

## 建構函式加原型

```javascript
function Person(name) {
  this.name = name;
}
Person.prototype.sayHi = function () {
  console.log('Hi! I am ' + this.name);
};

const amber = new Person('Amber');
const eason = new Person('Eason');
console.log(amber.sayHi === eason.sayHi); // true
```

把方法掛在原型上，所有實例共用同一個函式。

既然原型可以加東西，內建的 `Array.prototype` 當然也可以，但不要這樣做：你加的名字哪天變成標準方法，或跟別的函式庫撞名，會很難查。

## ES6 class

```javascript
class Person {
  constructor(name) {
    this.name = name;
  }
  sayHi() {
    console.log('Hi! I am ' + this.name);
  }
}

console.log(typeof Person); // function
console.log(Person === Person.prototype.constructor); // true
console.log(Object.getPrototypeOf(new Person('Amber')) === Person.prototype); // true
```

看吧，`class` 不是改用類別為基礎的物件導向，底下仍然是原型。`sayHi` 一樣掛在 `Person.prototype` 上。

差別是它比較嚴格：少了 `new` 會直接丟 `TypeError`。`constructor` 不寫也可以，會有預設的。

### 方法拿出來就沒有 this 了

```javascript
class Person {
  name = 'Amber';
  sayHi() {
    console.log('Hi! I am ' + this.name);
  }
  sayHiArrow = () => {
    console.log('Hi! I am ' + this.name);
  };
}

const amber = new Person();
const { sayHiArrow, sayHi } = amber;
sayHiArrow(); // Hi! I am Amber
sayHi(); // TypeError: Cannot read properties of undefined (reading 'name')
```

要嘛在 `constructor` 裡 `bind`，要嘛用箭頭函式的類別欄位。後者每個實例又是一份新函式，回到前面的取捨了。寫過 React class component 的人應該很有感。

### getter、setter、static 和私有欄位

```javascript
class Person {
  #age = 0;

  constructor(firstName, lastName) {
    this.firstName = firstName;
    this.lastName = lastName;
  }
  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }
  set age(value) {
    if (value < 0) throw new RangeError('年齡不能是負的');
    this.#age = value;
  }
  get age() {
    return this.#age;
  }
  static info() {
    console.log('這是 static 方法');
  }
}

const amber = new Person('Amber', 'Chu');
console.log(amber.fullName); // Amber Chu
amber.age = 20;
console.log(amber.age); // 20
Person.info(); // 這是 static 方法
console.log(typeof amber.info); // undefined
```

`static` 方法掛在類別本身，實例拿不到。以前用 `_age` 這種底線命名表示「請不要碰」，現在有 `#` 是真的碰不到。

## 繼承

ES5 的寫法要分兩步，借建構函式、再接原型鏈：

```javascript
function Person(name) {
  this.name = name;
}
Person.prototype.sayHi = function () {
  console.log('Hi! I am ' + this.name);
};

function Employee(name, position) {
  Person.call(this, name);
  this.position = position;
}
Employee.prototype = Object.create(Person.prototype);
Employee.prototype.constructor = Employee; // 這行常漏掉

new Employee('Amber', 'manager').sayHi(); // Hi! I am Amber
```

ES6 用 `extends` 和 `super` 一次做完：

```javascript
class Person {
  constructor(name) {
    this.name = name;
  }
  sayHi() {
    console.log('Hi! I am ' + this.name);
  }
}
class Employee extends Person {
  constructor(name, position) {
    super(name); // 要在使用 this 之前
    this.position = position;
  }
}

const amber = new Employee('Amber', 'manager');
amber.sayHi(); // Hi! I am Amber
console.log(amber instanceof Person); // true
```

![主控台截圖：展開 Employee 實例，沿原型鏈可以看到 Person 的 sayHi](/images/posts/js-creating-objects/01.png)

我當時的結論是專案裡最常碰到建構函式加原型，以及 `class` 這層語法糖。現在寫的話，多半就是物件字面值、一般函式，需要很多實例加行為時才用 `class`。

---

訂正：`class` 不一定要寫 `constructor`；ES5 繼承的範例漏了重設 `constructor`，`lastName` 大小寫打錯。

參考資料

- Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)
- [JavaScript 建立物件的七種方式全面總結](https://codertw.com/%E5%89%8D%E7%AB%AF%E9%96%8B%E7%99%BC/231599/)
- [ES6 篇 - Class（類別）](https://ithelp.ithome.com.tw/articles/10185583)
- [cythilya：ES6 Class](https://cythilya.github.io/2018/10/28/es6-class/)
