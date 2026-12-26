---
title: JavaScript 型別與運算子
date: 2019-05-14
updated: 2026-12-26
topic: 前端
tags:
  - javascript
summary: 明明應該相等卻回傳 false、3 < 2 < 1 竟然是 true。整理 JavaScript 的原始型別、運算子的優先順序，還有最常讓人昏頭的強制轉型。
keyPoints:
  - "不必告訴 JavaScript 引擎變數的型別，型別會跟著執行時放進去的值走。"
  - "比較一律用 === 和 !==，需要分辨 NaN 或 -0 時才用 Object.is。"
faq:
  - q: "為什麼 3 < 2 < 1 是 true？"
    a: "< 是由左至右運算，3 < 2 先得到 false，false 再被轉成 0，0 < 1 就是 true。"
legacyPath: /blogs/frontEnd/2019/20190514_2.html
---

有時候兩個東西看起來應該相等，卻回傳 `false`；有時候明明不該成立的式子是 `true`。原因多半是型別被偷偷轉掉了。這篇就來看看，在又愛又恨的 JavaScript 裡有哪些令人頭痛又必須注意的型別關係。

## 動態型別

不必告訴 JavaScript 引擎變數的型別，型別會跟著執行時放進去的值走。

```javascript
let x = 1;
console.log(typeof x); // number
x = 'one';
console.log(typeof x); // string
```

## 原始型別

不是物件的單一值叫原始型別（primitive），現在有七種：

| 型別 | 說明 |
| --- | --- |
| `undefined` | 宣告了但還沒給值時的預設值 |
| `null` | 「這裡是空的」，想表達清空時用它 |
| `boolean` | `true` / `false` |
| `number` | 只有一種浮點數（IEEE 754 雙精度），整數也是它 |
| `bigint` | 任意大的整數，寫成 `10n` |
| `string` | 字串 |
| `symbol` | 獨一無二的值，常拿來當物件的 key |

因為 `number` 是浮點數，所以會看到這種事：

```javascript
console.log(0.1 + 0.2); // 0.30000000000000004
console.log(typeof null); // object
```

第二行是歷史包袱，`null` 不是物件。

## 運算子其實很像函式

```javascript
const a = 3 + 4;
console.log(a); // 7
```

可以把 `+` 想成一個內建函式，只是寫在兩個參數中間（中綴表示法）。想成函式之後，就要問兩件事：

- **優先順序**：一行有很多運算子時誰先算，例如乘除比加減早。
- **結合性**：優先順序相同時，從左邊算還是右邊算。

`=` 是從右邊開始，而且會回傳右邊的值：

```javascript
let a = 2, b = 3, c = 4;
a = b = c; // 先做 b = c，回傳 4，再做 a = 4
console.log(a, b, c); // 4 4 4
```

完整順序表看 [MDN 的運算子優先順序](https://developer.mozilla.org/zh-TW/docs/Web/JavaScript/Reference/Operators/Operator_precedence)就好，記不住就加括號。

## 強制轉型

```javascript
console.log(1 + '2'); // 12
console.log('5' - 2); // 3
```

`+` 只要有一邊是字串就變成字串相接；`-` 沒有字串版本，所以反過來把字串轉成數字。

那這個呢？

```javascript
console.log(1 < 2 < 3); // true
console.log(3 < 2 < 1); // true ???
```

第二行怎麼會是 `true`？`<` 是由左至右運算，`3 < 2` 先得到 `false`，`false` 再被轉成 0，`0 < 1` 就是 `true`。第一行其實也只是剛好矇對：`true < 3` 變成 `1 < 3`。

`Number()` 可以看到轉出來是什麼。`Number(false)` 是 0，`Number(null)` 是 0，`Number('abc')` 和 `Number(undefined)` 是 `NaN`。

## `==`、`===` 和 `Object.is`

```javascript
console.log('3' == 3); // true，字串被轉成數字
console.log(false == 0); // true
console.log('' == 0); // true
console.log(null == 0); // false
console.log(null == undefined); // true
console.log(null >= 0); // true
```

最後三行放在一起看很妙：`==` 不會把 `null` 轉成數字，但 `>=` 會。這種規則背了也容易忘，所以比較一律用 `===` 和 `!==`，需要分辨 `NaN` 或 `-0` 時才用 `Object.is`。

```javascript
console.log(NaN === NaN); // false
console.log(Object.is(NaN, NaN)); // true
console.log(0 === -0); // true
console.log(Object.is(0, -0)); // false
```

`Object.is` 和 `===` 的差別就只有這兩個。唯一值得故意用 `==` 的地方是 `value == null`，一次檢查 `null` 和 `undefined`。

## 轉成 boolean 與預設值

放進 `if` 的值會被轉成 boolean。會變成 `false` 的是：`false`、`0`、`-0`、`0n`、`''`、`null`、`undefined`、`NaN`，其他都是 `true`（空陣列、空物件也是）。

要注意的是 0。它是合法的值，卻會被當成「沒有」。舊寫法用 `||` 給預設值就會踩到：

```javascript
const count = 0;
console.log(count || 10); // 10，0 被吃掉了
console.log(count ?? 10); // 0
```

`??` 只有左邊是 `null` 或 `undefined` 才用右邊。函式參數就直接寫預設值：

```javascript
function greet(name = '<Your name here>') {
  console.log('Hello ' + name);
}
greet(); // Hello <Your name here>
```

以前常看到 `window.lib = window.lib || {}`，那是函式庫在檢查全域有沒有同名的東西，避免蓋掉別人。現在用模組就少見了。

---

訂正：舊版寫原始型別有六種（漏了 `bigint`），`Boolean(NULL)` 大小寫錯誤會直接丟 `ReferenceError`。

筆記整理自 Udemy 課程[〈克服 JavaScript〉](https://www.udemy.com/javascriptjs/learn/v4/content)。
