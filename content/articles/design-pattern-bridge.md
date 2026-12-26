---
title: Design Pattern - Bridge
date: 2021-05-25
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
  - javascript
summary: 形狀乘上顏色，用繼承做會一直長出新類別。Bridge 模式把兩個會各自變化的維度拆開，再用組合接起來。
keyPoints:
  - "用 A × B (繼承) 的方式才能完成一個物件時，類別數量是相乘的；改成 A ＋ B (聚合)，就只是相加。"
  - "Shape 只要知道自己有一個顏色，顏色的行為由顏色自己負責。"
faq:
  - q: "Bridge 模式解決什麼問題？"
    a: "用 A × B (繼承) 的方式才能完成一個物件時，類別數量是相乘的；改成 A ＋ B (聚合)，就只是相加。"
legacyPath: /blogs/other/2021/20210525_1.html
---

> 《Design Patterns》：將抽象與實作解耦，使它們都可以獨立地變化。

第一次看到這句話應該是滿頭問號。大致上就是 A ＋ B 才能完成一個物件，而 A 和 B 又各有好幾種實作。用 A × B (繼承) 的方式才能完成一個物件時，類別數量是相乘的；改成 A ＋ B (聚合)，就只是相加。

## 一套簡單的繪圖軟體

任務是寫一個程式，可以畫矩形、圓形，顏色可以選紅色或白色。很直覺的寫法：

```javascript
class Shape {
  draw() {
    console.log('Drawing a shape');
  }
}
class Rec extends Shape {}
class Circle extends Shape {}

class RedRec extends Rec {
  draw() {
    console.log('Drawing a red rectangle');
  }
}
class WhiteRec extends Rec {
  draw() {
    console.log('Drawing a white rectangle');
  }
}
class RedCircle extends Circle {
  draw() {
    console.log('Drawing a red circle');
  }
}
class WhiteCircle extends Circle {
  draw() {
    console.log('Drawing a white circle');
  }
}

new RedCircle().draw(); // Drawing a red circle
```

![類別圖：Shape 底下分 Rec 和 Circle，兩者又各自分出紅色和白色的子類別](/images/posts/design-pattern-bridge/01.svg)

這樣可以跑，可是繪圖軟體怎麼可能只有矩形和圓形，顏色更是一堆。2 種形狀乘 2 種顏色是 4 個類別，10 種乘 10 種就是 100 個，可想而知會是很大的災難。而且「紅色怎麼畫」這件事在每個形狀裡都抄一遍，要改就要改一排。

## 什麼在發生變化

書裡給的方向是兩句話：「找出變化的地方，並將它封裝」、「優先使用物件組合，而不是類別繼承」。

這個繪圖軟體會變的有兩個東西：形狀和**顏色**。那就要問了：是顏色使用形狀，還是形狀使用顏色？

如果顏色要能直接畫圖形，它就得對形狀有相當的了解，裡面一定會塞形狀相關的設定，等於一個類別管兩件事。反過來，形狀不需要知道顏色怎麼實作，只要持有一個顏色就好。所以是形狀使用顏色。

```javascript
class Color {
  name() {
    throw new Error('子類別要實作 name()');
  }
}
class Red extends Color {
  name() {
    return 'red';
  }
}
class White extends Color {
  name() {
    return 'white';
  }
}

class Shape {
  constructor(color = new Red()) {
    this.color = color;
  }
  setColor(color) {
    this.color = color;
  }
}
class Rec extends Shape {
  draw() {
    console.log(`Drawing a ${this.color.name()} rectangle`);
  }
}
class Circle extends Shape {
  draw() {
    console.log(`Drawing a ${this.color.name()} circle`);
  }
}

const rec = new Rec();
rec.draw(); // Drawing a red rectangle
rec.setColor(new White());
rec.draw(); // Drawing a white rectangle
new Circle(new White()).draw(); // Drawing a white circle
```

![類別圖：Shape 持有一個 Color，形狀和顏色各自有自己的子類別](/images/posts/design-pattern-bridge/02.svg)

Shape 只要知道自己有一個顏色，顏色的行為由顏色自己負責。中間那條「持有」的線就是橋。加一個藍色只要多一個 `Blue`，所有形狀馬上能用；加三角形也只要一個類別。測試也是，新增一種只要測那一種。

JavaScript 沒有 `interface` 和 `abstract class`，上面用丟錯誤的父類別代替。用 TypeScript 的話寫 `interface Color { name(): string }` 就夠了，連父類別都不用。

## 難的地方

缺點是一開始很難判斷哪些算「抽象」、哪些算「實作」。我的看法是先不要猜：只有一個維度在變的時候，用不到 Bridge；等第二個維度真的冒出來，再拆也來得及。

它跟 [Strategy](https://refactoring.guru/design-patterns/strategy) 長得很像，都是持有另一個物件然後委派給它。差別在意圖：Strategy 是讓某個行為可以抽換，Bridge 是讓兩邊的類別階層可以分頭長大。

---

訂正：舊版把 Shape 拼成 Shap、`colorImplememtor` 也拼錯，已改正。

參考資料

- [Bridge](https://refactoring.guru/design-patterns/bridge)（Refactoring.Guru）
- [[ Day 21 ] 你的東西就是我的東西！ - 橋接模式](https://ithelp.ithome.com.tw/articles/10207956)
