---
title: 物件導向設計基本原則 S.O.L.I.D
date: 2021-04-27
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
summary: 讀程式的時間比寫的多很多，改壞東西的代價又高。SOLID 是物件導向最基本的五個原則，每一個配一段 JavaScript 或 TypeScript 說明它在防什麼。
keyPoints:
  - "一個類別只應該有一個讓它改變的理由。"
  - "加新功能靠新增程式，而不是改舊的程式。"
  - "子類別要能替換掉父類別，呼叫端不需要知道差別。"
faq:
  - q: "SOLID 是哪五個原則？"
    a: "單一職責、開放封閉、里氏替換、介面隔離、依賴反轉。"
legacyPath: /blogs/other/2021/20210427_1.html
---

軟體修 bug 很貴，越晚發現越貴；開發者辛苦的地方還在於，讀程式碼比寫花的時間多更多。所以怎麼寫出能維護的程式碼很重要。前人累積了很多設計模式，我們可以站在前人的肩膀上學。SOLID 是眾多物件導向設計原則裡最基本的五個，主要在講怎麼應付跟管理程式碼的變動。看懂它們，再去看設計模式會容易很多。

## SOLID

五個原則分別是：單一職責、開放封閉、里氏替換、介面隔離、依賴反轉。

## S：單一職責（SRP）

```javascript
class Employee {
  calculatePay() {}
  reportHours() {}
  save() {}
}
```

這個類別管了三件事：算薪水是會計的規則，回報工時是人資的規則，`save` 是資料庫的事。會計改算法時，很可能不小心弄壞人資在用的東西。

一個類別只應該有一個讓它改變的理由。拆開：

```javascript
class EmployeeData {
  constructor(name, hours, rate) {
    this.name = name;
    this.hours = hours;
    this.rate = rate;
  }
}

class PayCalculator {
  calculatePay(employee) {
    return employee.hours * employee.rate;
  }
}

class HourReporter {
  reportHours(employee) {
    return `${employee.name}: ${employee.hours}h`;
  }
}

const amy = new EmployeeData('Amy', 160, 200);
console.log(new PayCalculator().calculatePay(amy)); // 32000
console.log(new HourReporter().reportHours(amy)); // Amy: 160h
```

## O：開放封閉（OCP）

> “Software entities (classes, modules, functions, etc.) should be open for extension, but closed for modification.” — Bertrand Meyer

違反的樣子：

```javascript
class Employee {
  constructor(role) {
    this.role = role;
  }
  getSalary() {
    switch (this.role) {
      case 'ceo':
        return 300;
      case 'cto':
        return 200;
      default:
        throw new Error(`沒有這個職位：${this.role}`);
    }
  }
}

console.log(new Employee('ceo').getSalary()); // 300
```

每多一個職位就要打開 `getSalary` 改一次。改成從外面給計算方式：

```javascript
const salaryRules = {
  ceo: () => 300,
  cto: () => 200,
};

class Employee {
  constructor(calcSalary) {
    this.calcSalary = calcSalary;
  }
  getSalary() {
    return this.calcSalary();
  }
}

const staff = new Employee(() => 100); // 新職位，Employee 一行都沒改
console.log(staff.getSalary()); // 100
console.log(new Employee(salaryRules.ceo).getSalary()); // 300
```

加新功能靠新增程式，而不是改舊的程式。

## L：里氏替換（LSP）

> “Subtypes must be substitutable for their base types.”

子類別要能替換掉父類別，呼叫端不需要知道差別。經典的反例是「正方形是一種長方形」：

```javascript
class Rectangle {
  constructor() {
    this.width = 0;
    this.height = 0;
  }
  setWidth(w) {
    this.width = w;
  }
  setHeight(h) {
    this.height = h;
  }
  area() {
    return this.width * this.height;
  }
}

class Square extends Rectangle {
  setWidth(w) {
    this.width = this.height = w;
  }
  setHeight(h) {
    this.width = this.height = h;
  }
}

function resize(rect) {
  rect.setWidth(5);
  rect.setHeight(4);
  return rect.area();
}

console.log(resize(new Rectangle())); // 20
console.log(resize(new Square())); // 16
```

數學上沒錯，但 `resize` 預期寬高可以分開設定，換成 `Square` 結果就不對了。這種時候就不該用繼承。子類別覆寫方法時改了回傳型別、丟出父類別不會丟的錯，也是同一類問題。

## I：介面隔離（ISP）

> “Clients should not be forced to depend upon interfaces that they do not use.”

使用者不該被迫依賴用不到的方法。JavaScript 沒有 `interface`，用 TypeScript 比較看得清楚：

```typescript
interface Printer {
  print(doc: string): void;
}
interface Scanner {
  scan(): string;
}

// 只會列印的機器，不用假裝自己會掃描
class SimplePrinter implements Printer {
  print(doc: string) {
    console.log(doc);
  }
}

class AllInOne implements Printer, Scanner {
  print(doc: string) {
    console.log(doc);
  }
  scan() {
    return 'scanned';
  }
}
```

如果只有一個大的 `Machine` 介面，`SimplePrinter` 就得寫一個丟錯誤的 `scan`。同樣的想法套到函式：只需要名字就傳名字，不要把整個使用者物件丟進去。

## D：依賴反轉（DIP）

高層模組不應該依賴低層模組，兩者都應該依賴抽象；抽象不應該依賴細節，細節應該依賴抽象。

```typescript
interface OrderStore {
  save(id: string): void;
}

class OrderService {
  constructor(private store: OrderStore) {}
  place(id: string) {
    this.store.save(id);
  }
}

class MemoryStore implements OrderStore {
  ids: string[] = [];
  save(id: string) {
    this.ids.push(id);
  }
}

const store = new MemoryStore();
new OrderService(store).place('A001');
console.log(store.ids); // ['A001']
```

`OrderService` 不知道資料存在哪裡。要換成資料庫就寫另一個 `OrderStore`，測試的時候塞 `MemoryStore` 就好。注意重點在「依賴介面」，只是把 `new MySQL()` 搬到另一個類別裡包起來並不算。

## 不用每次都全套

這五個原則是拿來應付「變動」的。一個只跑一次的腳本硬要拆成五個類別跟三個介面，讀起來反而更累。可以等某段程式第二、第三次因為不同原因被改，再回頭拆。

---

訂正：舊版幾段範例有語法錯誤，里氏替換的例子也沒有講到重點（那是傳錯型別），已換掉。

參考資料

- [物件導向基本原則 SOLID (Ruby Sample)](https://blog.niclin.tw/2018/11/18/%E7%89%A9%E4%BB%B6%E5%B0%8E%E5%90%91%E5%9F%BA%E6%9C%AC%E5%8E%9F%E5%89%87-solid-ruby-sample/)
- [Understanding SOLID Principles in JavaScript](https://hackernoon.com/understanding-solid-principles-in-javascript-w1cx3yrv)
- [Clean Code: SOLID - Beau teaches JavaScript](https://www.youtube.com/watch?v=XzdhzyAukMM)
