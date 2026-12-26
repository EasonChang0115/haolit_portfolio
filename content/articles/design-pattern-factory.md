---
title: Design Pattern - Factory & Abstract Factory
date: 2021-06-12
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
  - javascript
summary: 用賣薯條的店，一路從 Simple Factory 寫到 Factory Method 和 Abstract Factory，看每一步是為了解決什麼，以及什麼時候根本不需要。
keyPoints:
  - "客戶物件只知道如何使用參照到的物件，不知道有什麼具體的物件。"
  - "工廠物件知道有哪些物件，但是不知道該如何使用。"
  - "所以當簡單工廠遇到多型跟繼承，就進化為工廠方法模式。"
faq:
  - q: "什麼是工廠？"
    a: "工廠是用來建立其他物件的函式、方法或物件，把「要建立哪一個」的決定跟使用物件的程式分開。"
  - q: "Simple Factory 是 GoF 設計模式嗎？"
    a: "它其實不在 GoF 那本書的模式清單裡，比較像是大家常用的寫法。"
legacyPath: /blogs/other/2021/20210612_1.html
---

如果使用物件的程式同時還要負責建立它，它就得知道很多事：有哪些類別、建構子要什麼參數、建好之後怎麼設定。這些知識散在各處，改一個就要翻全部。

工廠就是用來解決這件事的。工廠是用來建立其他物件的函式、方法或物件，把「要建立哪一個」的決定跟使用物件的程式分開。

![類別圖：客戶物件只依賴產品介面，工廠物件負責建立具體產品](/images/posts/design-pattern-factory/01.svg)

客戶物件只知道如何使用參照到的物件，不知道有什麼具體的物件。工廠物件知道有哪些物件，但是不知道該如何使用。

## 我要賣薯條！

那就來開間賣薯條的店。

```javascript
class Chips {
  eat() {
    console.log('eat chips');
  }
}

class McChicken {
  eat() {
    console.log('eat McChicken');
  }
}

class Store {
  getFood(type) {
    switch (type) {
      case 'chips':
        return new Chips();
      case 'mcChicken':
        return new McChicken();
      default:
        throw new Error(`不提供 ${type}`);
    }
  }
}

const store = new Store();
store.getFood('chips').eat(); // eat chips
store.getFood('mcChicken').eat(); // eat McChicken
```

客人不需要知道薯條怎麼做的，給一個正確的參數就拿得到東西。這叫簡單工廠（Simple Factory）。順帶一提，它其實不在 GoF 那本書的模式清單裡，比較像是大家常用的寫法。

缺點是每多一個品項就要進來改 `switch`，跟開放封閉原則打架。品項不多的話，這樣就很夠了，也可以用物件對照表取代 `switch`。

## 薯條熱賣，再開一家店

第一家叫麥當勞，第二家叫肯德基。兩家都賣薯條，但薯條不一樣。

```javascript
class Chips {
  eat() {
    console.log('eat chips');
  }
}
class McChips extends Chips {
  eat() {
    console.log('eat McDonald chips');
  }
}
class KFCChips extends Chips {
  eat() {
    console.log('eat KFC chips');
  }
}

class ChipsStore {
  getChips() {
    throw new Error('子類別要實作 getChips()');
  }
  order() {
    const chips = this.getChips(); // 不知道拿到哪一種，只管用
    chips.eat();
  }
}
class McDonaldStore extends ChipsStore {
  getChips() {
    return new McChips();
  }
}
class KFCStore extends ChipsStore {
  getChips() {
    return new KFCChips();
  }
}

new McDonaldStore().order(); // eat McDonald chips
new KFCStore().order(); // eat KFC chips
```

![類別圖：McDonaldStore 和 KFCStore 繼承 ChipsStore，各自建立自己的薯條](/images/posts/design-pattern-factory/02.svg)

父類別定好流程（`order`），真正建立物件的是子類別。所以當簡單工廠遇到多型跟繼承，就進化為工廠方法模式。

> 工廠方法模式定義了一個建立物件的介面，但由子類別決定要實體化哪一個。

加第三家店（例如派克雞排）只要多寫兩個類別，舊的程式不用動。代價是類別會越來越多。框架很常用這招：框架寫流程，要建立什麼留給使用框架的人覆寫。

## 我想要賣雞塊！

現在兩家店都要賣雞塊。如果每種產品各開一組工廠，就會變成 `McDonaldChipsStore`、`McDonaldChickenStore`、`KFCChipsStore`、`KFCChickenStore`……而且很容易不小心把麥當勞的薯條配上肯德基的雞塊。

所以把「同一家的產品」交給同一個工廠生產：

```javascript
const eatable = (name) => ({ eat: () => console.log(`eat ${name}`) });

class McDonald {
  getChips() {
    return eatable('McDonald chips');
  }
  getChicken() {
    return eatable('McNuggets');
  }
}
class KFC {
  getChips() {
    return eatable('KFC chips');
  }
  getChicken() {
    return eatable('KFC chicken');
  }
}

function serveMeal(store) {
  store.getChips().eat();
  store.getChicken().eat();
}

serveMeal(new McDonald()); // eat McDonald chips / eat McNuggets
serveMeal(new KFC()); // eat KFC chips / eat KFC chicken
```

![類別圖：McDonald 和 KFC 兩個工廠都能建立薯條與雞塊](/images/posts/design-pattern-factory/03.svg)

這就是抽象工廠（Abstract Factory）。

> 《Design Patterns》：為建立一組相關或相依的物件提供一個介面，而且無須指定它們的具體類別。

「抽象」指的是針對一整組物件的抽象。很適合「一換就要整套換」的情況：不同作業系統的 UI 元件、不同地區的稅制和日期格式。

反過來說，要多加一種「產品」（例如可樂）就很痛，每個工廠都要改。所以它適合產品種類固定、但「哪一家」會增加的場合。

## JavaScript 可以做抽象工廠嗎？

以前常聽到的說法是這是 Java、C++ 這種強型別語言的東西。JavaScript 沒有抽象類別跟介面語法，但上面那樣，兩個物件有一樣的方法就能互換了。想要型別檢查就用 TypeScript 定 `interface Store`。

很多時候連類別都不用，一個回傳物件的函式就是工廠。先寫最簡單的那種，等 `switch` 開始到處重複再升級。

---

訂正：舊版最後兩段範例無法執行（類別裡多了逗號、呼叫了不存在的類別和方法），已重寫。

參考資料

- [設計模式 - 工廠方法及抽象工廠](https://blog.techbridge.cc/2017/05/22/factory-method-and-abstract-factory/)
- [Factory Method](https://refactoring.guru/design-patterns/factory-method)、[Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)（Refactoring.Guru）
- [做好自己會做的就好啦～抽象工廠模式](https://ithelp.ithome.com.tw/articles/10208955)
