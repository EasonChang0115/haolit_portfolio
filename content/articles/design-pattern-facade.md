---
title: Design Pattern - Facade
date: 2021-05-14
updated: 2026-12-26
topic: 其他
tags:
  - principle
  - software
  - javascript
summary: Facade 是在複雜的子系統或第三方套件外面包一層比較好用的介面。這篇先講我為什麼回頭學設計模式，再用閉包和 Canvas 繪圖的例子說明 Facade 怎麼寫、代價是什麼。
keyPoints:
  - "Facade 就是在一堆子系統或第三方套件前面放一個比較簡單的入口。"
  - "它沒有把底下的東西鎖起來，需要細節的人還是可以繞過去直接用。"
faq:
  - q: "Facade 模式是什麼？"
    a: "Facade 就是在一堆子系統或第三方套件前面放一個比較簡單的入口。"
legacyPath: /blogs/other/2021/20210514_1.html
---

「模式是在某一個背景下某個問題的解決方案。」這個講法來自建築師 Christopher Alexander，模式語言的想法最早是他在建築領域提出的，後來才被軟體開發借來用。

## 為什麼要去學設計模式

這兩年專案上的經驗，讓我不得不好好正視設計模式（Design Pattern）。

通常我們解決問題，一開始的想法就是 Divide & Conquer，沒錯，就是演算法教的分而治之，把問題分解成好多個小問題，再一一擊破。專案上我也用物件導向來設計，希望解決之後難維護、不夠靈活的問題。一開始的解法就是過分依賴繼承，設計的時候很輕鬆，也符合當下的需求，但例外情況越來越多。

雖然初期規劃時已經盡可能想到各種變化了，但需求的變化還是讓我難以招架。需求一多，就得處理新的變數、多加一些判斷，就這樣過了一年，處理 bug 的時間比開發的時間還多。

:::warning
需求通常是不完整的、錯誤的，而且容易讓人誤會。重點是，它完完全全不會告訴你什麼是<span class="emphasis">真正的需求</span>。
:::

我的物件導向用法沒有錯，缺的是整個軟體開發的視角，所以設計出來的東西只能應付當下想到的問題。設計模式給我的幫助大概是這些：

- 有比較高的觀察角度，不會一直盯著某個函式，修了細節卻忽略更重要的事。
- 重複出現的問題有現成的解法可以參考。
- 團隊溝通有共同的詞，講「這裡包一層 Facade」大家就懂了。
- 最後就算不套模式，也能用這個視角想出比較好的做法。

設計模式背後的原則可以看[物件導向設計基本原則 S.O.L.I.D](/articles/solid-principles#solid)。

## Facade 模式

> 《Design Patterns》：為子系統中的一組介面定義一個統一的介面。Facade 模式定義了一個更高層的介面，讓子系統更容易使用。

白話一點，Facade 就是在一堆子系統或第三方套件前面放一個比較簡單的入口。

不知道大家有沒有玩過 iPhone 的捷徑？把幾個 App 的部分功能挑出來組合成一個新功能，之後按一下，想做的動作就一次做完。你根本不需要關心它用了哪個 App 的哪個功能，這就是一種 Facade。

![類別圖：客戶端只呼叫 Facade，由 Facade 去使用三個子系統](/images/posts/design-pattern-facade/01.svg)

要注意一件事：它沒有把底下的東西鎖起來，需要細節的人還是可以繞過去直接用。Facade 只是讓大多數人不用繞過去。

### 範例一：用閉包收起細節

```javascript
const robot = (function () {
  const _private = {
    i: 5,
    get() {
      console.log('current value: ' + this.i);
    },
    set(val) {
      this.i = val;
    },
    run() {
      console.log('running');
    },
  };

  return {
    facade(args) {
      _private.set(args.val);
      _private.get();
      if (args.run) {
        _private.run();
      }
    },
  };
})();

robot.facade({ run: true, val: 10 });
// current value: 10
// running
```

外面只看得到 `facade`，`_private` 裡有幾個方法、呼叫順序是什麼，全部是裡面的事。這個寫法參考自 Addy Osmani 的《Learning JavaScript Design Patterns》。現在用 ES modules 的話，不 `export` 的東西本來就是私有的，不需要自己包 IIFE，但想法一樣。

### 範例二：包一層繪圖套件

專案裡很常見的情況是套件功能很多，但團隊只用到其中一小塊。下面用 [Fabric.js](https://fabricjs.com/) 當例子（v7 的寫法，以前的 `import { fabric } from 'fabric'` 已經不能用了）：

```typescript
import { Canvas, Circle, Path } from 'fabric';

const defaults = { fill: 'white', stroke: 'black', strokeWidth: 1 };

class Board {
  private canvas: Canvas;

  constructor(element: HTMLCanvasElement) {
    this.canvas = new Canvas(element, {
      width: 800,
      height: 600,
      backgroundColor: '#F0F1F5',
      selection: false,
    });
  }

  drawCircle(x: number, y: number, radius: number) {
    return this.add(new Circle({ ...defaults, left: x, top: y, radius }));
  }

  drawPath(d: string) {
    return this.add(new Path(d, { ...defaults, fill: '' }));
  }

  private add<T extends Circle | Path>(shape: T) {
    shape.selectable = false;
    this.canvas.add(shape);
    return shape;
  }
}

const board = new Board(document.querySelector('canvas')!);
board.drawCircle(100, 100, 40);
board.drawPath('M 0 0 L 200 200');
```

使用的人只要知道「畫圓」跟「畫線」。畫布大小、預設顏色、能不能被拖曳，都收在裡面。之後如果套件改版（像上面的 import 寫法），要改的地方也只有這一個檔案。

看到這裡是不是覺得，自己平常就是在用 Facade 寫程式，卻不知道它叫 Facade？

jQuery 就是很典型的例子：當年各家瀏覽器的 DOM API 又亂又不一致，它在上面包了一層統一好用的介面。

## 代價

1. Facade 很好地封裝了程式碼給使用者，卻會缺少調用的靈活性跟可變性。上面的 `drawCircle` 想改框線顏色就沒辦法，要嘛加參數，要嘛繞過去。
2. 子系統多了新功能，Facade 常常要跟著改，跟開放封閉原則有點打架。
3. 什麼功能都往裡面塞，最後會長成一個什麼都管的大類別。

所以「很多地方用同一套固定流程」的時候才值得包。只有一個地方在用，直接呼叫套件就好。

模式只是提出通用的方法，可以當設計初期的藍圖，並不能直接照抄。

---

訂正：舊版的兩段範例都無法執行（語法錯誤、對 `const` 重新賦值、Fabric.js 舊版寫法），已換成可執行的版本。

參考資料

- [Facade](https://refactoring.guru/design-patterns/facade)（Refactoring.Guru）
- [[Design Pattern] Facade 門面模式](https://ithelp.ithome.com.tw/articles/10227186)
- [Learning JavaScript Design Patterns](https://addyosmani.com/resources/essentialjsdesignpatterns/book/)
