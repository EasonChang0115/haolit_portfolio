---
title: Design Pattern - Adapter
date: 2021-05-15
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
  - javascript
summary: Adapter 模式就像電源轉接頭，讓介面對不上的類別可以一起工作。用隔壁老王的貓當例子，看怎麼把第三方套件接進自己的程式又不破壞多型。
keyPoints:
  - "建立新的介面，讓不相容的介面可以一起合作。"
  - "Adapter 最常見的用途就是保持多型。"
faq:
  - q: "什麼時候適合用 Adapter 模式？"
    a: "想用既有類別的功能，但介面跟目前系統的不一樣。"
legacyPath: /blogs/other/2021/20210515_1.html
---

生活上常見的 Adapter 就是電源轉接頭：插座和插頭對不上，中間接一個東西就能用了。程式裡的 Adapter 模式做的是同一件事：建立新的介面，讓不相容的介面可以一起合作。

> 《Design Patterns》：將一個類別的介面轉換成客戶希望的另一個介面。Adapter 模式使原本由於介面不相容而不能一起工作的類別可以一起工作。

## 先複習一下多型

> 維基百科：多型指為不同資料類型的實體提供統一的介面。

定義一個比較抽象的方法，讓子類別<span class="emphasis">繼承</span>，子類別再用各自的行為完成它：

```javascript
class Animal {
  move() {
    console.log('move');
  }
}

class Dog extends Animal {
  move() {
    console.log('run'); // 覆寫父類別 Animal.move()
  }
}

class Bird extends Animal {
  move() {
    console.log('fly');
  }
}

function act(animal) {
  animal.move(); // 實際執行的是各子類別自己的版本
}

act(new Dog()); // run
act(new Bird()); // fly
```

`act` 不用知道傳進來的是狗還是鳥。

## 現在問題來了

要加入新的動物「貓」，而且要跟隔壁老王的貓一樣可以跳來跳去。身為開發者當然要去看看老王的貓是怎麼跳的，結果發現老王是用第三方開源套件做的：

```javascript
// 第三方套件，我們不能改它
class ThirdCat {
  jump() {
    console.log('jump');
  }
}
```

時間不夠，沒辦法自己刻貓跳的動作，所以我們也想用這個套件。但是：

1. 它的方法叫 `jump`，我們的介面叫 `move`。
2. 它不是從 `Animal` 衍生出來的。

也就是說不能直接拿 `ThirdCat` 來用，因為我想保持 `Animal` 的多型。改第三方套件的原始碼也不是辦法，下次升級就被蓋掉了。

需要的東西就在眼前，怎麼辦？

## 包一層

建立一個繼承自 `Animal` 的 `Cat`，在 `move` 裡面呼叫第三方的方法：

```javascript
class Animal {
  move() {
    console.log('move');
  }
}

class ThirdCat {
  jump() {
    console.log('jump');
  }
}

class Cat extends Animal {
  #thirdCat = new ThirdCat();

  move() {
    this.#thirdCat.jump();
  }
}

function act(animal) {
  animal.move();
}

act(new Cat()); // jump
```

`Cat` 就是 Adapter。對 `act` 來說牠跟 `Dog`、`Bird` 沒兩樣。

![類別圖：Dog、Bird、Cat 繼承 Animal，Cat 內部持有第三方的 ThirdCat](/images/posts/design-pattern-adapter/01.svg)

抽掉貓和狗，結構長這樣：

![類別圖：Client 使用 Target 介面，Adapter 實作 Target 並把呼叫轉給 Adaptee](/images/posts/design-pattern-adapter/02.svg)

在 JavaScript 裡不一定要用類別。只是要把一個函式的參數換個樣子，寫一個轉接函式就好：

```javascript
// 套件要的是 (經度, 緯度)，我們系統裡存的是 { lat, lng }
const thirdDistanceFromOrigin = (lng, lat) => Math.hypot(lng, lat);

const distance = ({ lat, lng }) => thirdDistanceFromOrigin(lng, lat);

console.log(distance({ lat: 3, lng: 4 })); // 5
```

## 什麼時候用

- 想用既有類別的功能，但介面跟目前系統的不一樣。
- 用第三方函式庫，拿不到或不能改它的原始碼。
- 想把對第三方的依賴集中在一個地方，日後要換套件只改 Adapter。

**Adapter 最常見的用途就是保持多型**。

缺點是用多了系統會很雜，追一個呼叫要多跳一層。如果介面是你自己的、改得動，直接改一致比較實在，不要為了套模式而套。

順便跟 [Facade](https://refactoring.guru/design-patterns/facade) 分一下：Facade 是把一組複雜的介面簡化成好用的入口；Adapter 是把某個介面轉成另一個已經約定好的介面。

---

訂正：舊版的 `console.log` 拼錯，`Cat.move()` 只回傳函式沒有呼叫，貓其實不會跳。

參考資料

- [Adapter](https://refactoring.guru/design-patterns/adapter)（Refactoring.Guru）
- [[Design Pattern] Adapter 配接器模式](https://ithelp.ithome.com.tw/articles/10219666)
