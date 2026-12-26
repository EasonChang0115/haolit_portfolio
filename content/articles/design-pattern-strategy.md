---
title: Design Pattern - Strategy
date: 2021-05-20
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
  - javascript
summary: 玩家要會飛，有人要翅膀、有人要螺旋槳、有人要噴射。從 switch、繼承一路改到 Strategy 模式，把會變的行為抽出來替換。
keyPoints:
  - "Strategy 是將概念上相同、但實作方式不同的動作，抽出來管理並運用。"
  - "好處是將演算法的選擇和實作分離。"
  - "缺點是變化的管理會更為複雜（衍生的類別越多越難管理）。"
faq:
  - q: "JavaScript 裡一定要用類別寫 Strategy 嗎？"
    a: "JavaScript 的函式本來就能當參數傳，很多時候這樣寫就夠了。"
legacyPath: /blogs/other/2021/20210520_1.html
---

抽象類別和介面一直是物件導向設計的重點，又強調 reuse，讓我深深陷進去，不斷用繼承，結果養出巨肥的繼承鏈和冗餘的程式。處理新需求的時候往往只顧著把功能生出來，忽略整個架構，寫出來的程式碼讓社會多個工作機會而已。

Strategy 模式就是我後來換個角度看需求變化的方法之一：將概念上相同、但實作方式不同的動作，抽出來管理並運用。

> 《Design Patterns》：定義一系列的演算法，把它們一個個封裝起來，並且使它們可以互相替換。Strategy 模式使演算法可以獨立於使用它的客戶而變化。

## 一開始的設計

玩家要求可以在天上飛，那就在類別上加 `fly` 方法：

```javascript
class Player {
  fly() {
    console.log('I can fly');
  }
}

new Player().fly(); // I can fly
```

收工。然後有些玩家要用翅膀飛，有些要用螺旋槳，還有人要噴射。

## 方法一：switch

```javascript
class Player {
  fly(type) {
    switch (type) {
      case 'wing':
        console.log('Fly with wings');
        break;
      case 'propeller':
        console.log('Fly with propeller');
        break;
      case 'jet':
        console.log('Fly with jet');
        break;
    }
  }
}

new Player().fly('wing'); // Fly with wings
```

看起來很合理，老實說新手通常都這樣做。問題在選項變多之後，尤其是選項裡還有選項（翅膀可以像老鷹滑翔，也可以像麻雀拍翅膀），分支會越來越模糊。每次改一個，就得一行一行看有哪裡受影響，漏改一個地方就是一個 bug。

## 方法二：繼承

資深一點的會用繼承，讓子類別覆寫：

```javascript
class Player {
  fly() {
    console.log('I can fly');
  }
}
class WingPlayer extends Player {
  fly() {
    console.log('Fly with wings');
  }
}
class JetPlayer extends Player {
  fly() {
    console.log('Fly with jet');
  }
}

new WingPlayer().fly(); // Fly with wings
new JetPlayer().fly(); // Fly with jet
```

![類別圖：WingPlayer、PropellerPlayer、JetPlayer 繼承 Player 並覆寫 fly](/images/posts/design-pattern-strategy/01.svg)

這招這次有效，不保證下次有效。玩家不會只有飛行一件事，之後加上跑法、攻擊方式，組合起來子類別會多到爆。而且玩家撿到噴射背包想換飛法怎麼辦？物件建立之後類別就定了。

## 把會變的東西抽出來

這裡會變的是「飛」這個動作。把它封裝成獨立的東西，讓 `Player` 持有它，而不是繼承出一堆 `Player`。

```javascript
class Wing {
  flying() {
    console.log('Fly with wings');
  }
}
class Propeller {
  flying() {
    console.log('Fly with propeller');
  }
}
class Jet {
  flying() {
    console.log('Fly with jet');
  }
}

class Player {
  fly(action) {
    action.flying();
  }
}

const player = new Player();
player.fly(new Wing()); // Fly with wings
player.fly(new Jet()); // Fly with jet
```

![類別圖：Player 持有 Fly，Wing、Propeller、Jet 是三種飛行方式](/images/posts/design-pattern-strategy/02.svg)

只有一個 `Player`，<span class="emphasis">Player 不負責飛行的實作</span>。哪天 `Animal` 也要會飛，同一批飛行物件直接拿去用。

## 用函式寫更短

上面是照類別圖寫的。JavaScript 的函式本來就能當參數傳，很多時候這樣寫就夠了：

```javascript
const flyStrategies = {
  wing: () => console.log('Fly with wings'),
  propeller: () => console.log('Fly with propeller'),
  jet: () => console.log('Fly with jet'),
};

function fly(type) {
  const strategy = flyStrategies[type];
  if (!strategy) throw new Error(`沒有這種飛法：${type}`);
  strategy();
}

fly('jet'); // Fly with jet
```

`array.sort((a, b) => a - b)` 傳進去的比較函式，其實就是一個策略。

## 值不值得

好處是將演算法的選擇和實作分離，允許根據情況進行選擇，每個策略也可以單獨測試。

缺點是變化的管理會更為複雜（衍生的類別越多越難管理），看程式的人也要多找一層才知道實際跑哪一段。如果就兩三種、而且很久不會動，`if` 寫一寫完全沒問題。

---

訂正：舊版的結構圖取自他人論文插圖，已移除，改用自己畫的圖。

參考資料

- [Strategy](https://refactoring.guru/design-patterns/strategy)（Refactoring.Guru）
- [[Design Pattern] Strategy 策略模式](https://ithelp.ithome.com.tw/articles/10220739)
