---
title: The F2E Week2 新接龍
date: 2019-07-22
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - vue
  - 六角學院
summary: 2019 年參加六角學院 The F2E 第二週做新接龍的開發思路：拖曳時的牌要怎麼設計資料、52 張牌怎麼隨機發成 8 列，以及當時用的拖曳套件。
keyPoints:
  - "新接龍的牌本身也是拖曳目標，所以牌的資料除了花色和數字，還要記得身上疊了什麼牌。"
  - "從牌堆隨機抽走一張就移除一張，可以保證 52 張牌不會發重複。"
  - "Vue.Draggable 支援 Vue 2，Vue 3 要改用 vuedraggable 4。"
faq:
  - q: "新接龍的 8 列牌要各發幾張？"
    a: "前 4 列各發 7 張，後 4 列各發 6 張，合起來剛好是 52 張。"
  - q: "怎麼判斷一張牌能不能疊到另一張牌上？"
    a: "兩張牌的顏色要一紅一黑，被拖的牌數字要比目標牌少 1，而且目標牌身上還沒有其他牌。"
legacyPath: /blogs/other/2019/20190722_1.html
---

沒想到第二個禮拜這麼快就來了，題目老實說拿到還是沒什麼頭緒。新接龍，感覺有點挑戰，實務上很少碰到拖曳的功能，既然這麼有趣那就來挑戰一下吧。順便寫一下我的開發思路給各位參考，有不好的地方請多多指教。

成果在這裡：[線上遊戲](https://easonchang0115.github.io/TheF2E_Week2_FreeCell/dist/)、[原始碼](https://github.com/EasonChang0115/TheF2E_Week2_FreeCell)。

## 題目要什麼

1. 規則跟以前玩的新接龍一模一樣。
2. 要有上一步的功能。
3. 計時遊玩時間。

## 拖曳

新接龍最主要的就是拖曳牌組，其他功能老實說都不是最主要的技術。拖曳的規則做出來，上一步、計時都不會太複雜。

先來看看牌在拖曳的時候發生什麼事，我錄了一段[範例影片](https://www.youtube.com/watch?v=rcFGofJk-Ec)。

牌可以拖到哪裡？

1. 目標的框上。
2. 拖到牌上，注意，可以拖到牌上喔。
3. 可以整組牌一起拖。

這代表牌本身也是拖曳的目標，所以牌的資料不能只有花色和數字，要加上有沒有其他牌在自己身上。於是設計成這樣：

```json
{
  "id": "diamond_4",
  "number": 4,
  "color": "red",
  "flower": "diamond",
  "fixed": true,
  "childElement": []
}
```

`id` 直接用花色加數字的字串，`fixed` 代表這張牌能不能拖，`childElement` 是拖到它身上的牌（可以預想到這會是個遞迴）。

每張牌身上只能放一張牌，所以拖曳規則要加上：`childElement` 的長度大於 0 就拖曳失敗。加上顏色和數字的規則，判斷大概長這樣：

```js
function canStack(card, target) {
  return (
    target.childElement.length === 0 &&
    card.color !== target.color &&
    card.number === target.number - 1
  );
}

const card = (color, number, childElement = []) => ({ color, number, childElement });

console.log(canStack(card('black', 3), card('red', 4))); // true
console.log(canStack(card('red', 3), card('red', 4))); // false
console.log(canStack(card('black', 3), card('red', 4, [card('black', 3)]))); // false
```

## 亂數牌組

之前看到大神給出亂數牌組的[思路](https://hsiangfeng.github.io/javascript/20190712/1140639545/)：準備好 52 張牌的陣列，隨機抽走放到 8 組陣列裡，4 組 7 張、4 組 6 張。抽走就拿掉，下次從剩下的抽，自然不會重複。

```js
const suits = ['spade', 'heart', 'diamond', 'club'];
const cards = suits.flatMap((flower) =>
  Array.from({ length: 13 }, (_, i) => ({
    id: `${flower}_${i + 1}`,
    number: i + 1,
    color: flower === 'heart' || flower === 'diamond' ? 'red' : 'black',
    flower,
  })),
);

// 前 4 列各 7 張，後 4 列各 6 張
const columns = [7, 7, 7, 7, 6, 6, 6, 6].map((size) => {
  const column = [];
  for (let i = 0; i < size; i++) {
    const index = Math.floor(Math.random() * cards.length);
    column.push(...cards.splice(index, 1));
  }
  return column;
});

console.log(columns.map((column) => column.length)); // [7, 7, 7, 7, 6, 6, 6, 6]
console.log(new Set(columns.flat().map((card) => card.id)).size); // 52
console.log(cards.length); // 0
```

## 設計圖

第二週看到很多很棒、我很喜歡的設計圖，挑來挑去採用小丑帽的設計，真的蠻喜歡那頂帽子的。

## 用了什麼

1. Vue CLI 3（Vue + Vuex）。
2. [Vue.Draggable](https://github.com/SortableJS/Vue.Draggable)：下班時間真的不多，所以直接用這個很多顆星星的拖曳套件，基本上符合我的需求，也順便練習看文件。

Vue.Draggable 支援的是 Vue 2。現在用 Vue 3 的話要裝 `vuedraggable@next`（4.x 版），專案也改用 `npm create vue@latest` 建立，狀態管理用 Pinia。

## 掙扎過的兩件事

1. 要不要做提示：這問題我想了兩天，就花點時間補上吧。畢竟弄成完整的遊戲，成就感也比較大。
2. RWD：這週的題目好像不太適合做行動版，再看看吧。

*更正：原本的發牌程式兩個迴圈都塞進同一列，上面的版本改成照 8 列的張數發牌。*
