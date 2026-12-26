---
title: JavaScript 陣列處理方式
date: 2019-07-31
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 實務上天天在處理 JSON 陣列。整理 filter、find、forEach、map、every、some、reduce 七個常用方法，各自回傳什麼、哪裡容易踩雷。
keyPoints:
  - "filter 回傳一個新陣列，只留下符合條件的元素，原陣列不動。"
  - "forEach 沒有辦法用 break 或 continue 跳出。"
faq:
  - q: "forEach 和 map 差在哪裡？"
    a: "map 會回傳一個等長的新陣列，forEach 回傳 undefined，只是把每個元素走一遍。"
legacyPath: /blogs/frontEnd/2019/20190731_1.html
---

老實說，實務上大量需要處理資料，尤其是 JSON 格式的資料，排序、分析、過濾都要，索性把我常用的陣列方法整理一下。

下面的例子都用這份資料：

```javascript
const people = [
  { name: 'Jason', grade: 'A', age: 18 },
  { name: 'Eason', grade: 'B', age: 19 },
  { name: 'Scars', grade: 'C', age: 2 },
  { name: 'Paku', grade: 'C', age: 3 },
];
```

這些方法的 callback 拿到的參數都一樣：目前的元素、索引、原陣列（`reduce` 多一個累加值在最前面）。

## filter：挑出符合的

```javascript
const people = [
  { name: 'Jason', age: 18 },
  { name: 'Eason', age: 19 },
  { name: 'Scars', age: 2 },
  { name: 'Paku', age: 3 },
];
console.log(people.filter((p) => p.age > 10).map((p) => p.name)); // [ 'Jason', 'Eason' ]
console.log(people.filter((p) => p.age % 2 === 0).map((p) => p.name)); // [ 'Jason', 'Scars' ]
```

filter 回傳一個新陣列，只留下符合條件的元素，原陣列不動。callback 什麼都沒回傳就等於全部不符合，得到空陣列。

順手可以拿來去重複：

```javascript
const list = ['a', 1, 2, 3, 2, 3, 'b', 'a'];
console.log(list.filter((item, i) => list.indexOf(item) === i)); // [ 'a', 1, 2, 3, 'b' ]
console.log([...new Set(list)]); // 一樣的結果
```

`indexOf` 每次都從頭找，資料多會慢，現在直接用 `Set`。要注意兩個內容相同的物件是不同的參照，`Set` 不會幫你去掉。

## find：只拿第一個

```javascript
const people = [
  { name: 'Scars', grade: 'C' },
  { name: 'Paku', grade: 'C' },
];
console.log(people.find((p) => p.grade === 'C').name); // Scars
console.log(people.find((p) => p.grade === 'Z')); // undefined
```

符合的有兩個也只回傳第一個。找不到是 `undefined`，後面直接接 `.name` 就爆了，記得用 `?.`。

## forEach 和 map

```javascript
const people = [
  { name: 'Jason', age: 18 },
  { name: 'Scars', age: 2 },
];

const nothing = people.forEach((p) => p.name);
console.log(nothing); // undefined

console.log(people.map((p) => p.age > 5)); // [ true, false ]
console.log(people.map((p) => `${p.name} ${p.age} 歲`)); // [ 'Jason 18 歲', 'Scars 2 歲' ]
```

map 會回傳一個等長的新陣列，forEach 回傳 `undefined`，只是把每個元素走一遍。要新資料就用 `map`，要做事（印出來、存起來）才用 `forEach`。

`map` 有個新手陷阱：想用它過濾，不符合的 `return false`。結果陣列長度不會變，只是多了一堆 `false`。過濾是 `filter` 的工作。

另一個是 forEach 沒有辦法用 `break` 或 `continue` 跳出。callback 裡的 `return` 只是結束這一輪，相當於 `continue`；要中途停下來請用 `for...of`。

## every 和 some

```javascript
const ages = [18, 19, 2, 3];
console.log(ages.every((age) => age < 25)); // true
console.log(ages.every((age) => age > 10)); // false
console.log(ages.some((age) => age > 10)); // true
console.log(ages.some((age) => age > 25)); // false
```

`every` 要全部通過，`some` 有一個通過就好，而且結果確定了就不再往下跑。小陷阱：空陣列的 `every` 是 `true`。

## reduce：把整個陣列收成一個值

它和其他幾個差很多：callback 第一個參數是上一輪回傳的值，第二個參數是初始值。

```javascript
const people = [{ age: 18 }, { age: 19 }, { age: 2 }, { age: 3 }];

console.log(people.reduce((sum, p) => sum + p.age, 0)); // 42
console.log(people.reduce((max, p) => Math.max(max, p.age), 0)); // 19
```

初始值請一定要給。沒給的話會拿第一個元素當起點，這裡第一個是物件，結果會很奇怪；空陣列還會直接丟 `TypeError`。

## 後來多出來的幾個好用方法

```javascript
const ages = [18, 19, 2, 3];
console.log(ages.toSorted((a, b) => a - b)); // [ 2, 3, 18, 19 ]
console.log(ages); // [ 18, 19, 2, 3 ]
console.log(ages.at(-1)); // 3

const grouped = Object.groupBy(ages, (age) => (age > 10 ? 'big' : 'small'));
console.log(grouped.big, grouped.small); // [ 18, 19 ] [ 2, 3 ]
```

`sort` 會改到原陣列，`toSorted` 不會。以前分組都用 `reduce` 硬刻，現在有 `Object.groupBy`（比較舊的瀏覽器和 Node 版本沒有，用之前查一下支援度）。

---

訂正：舊版 `forEach` 寫到可以用 `break` 略過（不行），`reduce` 範例的變數名稱對不上、總和也寫錯。

參考資料

- [JavaScript 陣列處理方法](https://wcc723.github.io/javascript/2017/06/29/es6-native-array/)
