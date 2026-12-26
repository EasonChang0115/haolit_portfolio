---
title: 未來的 CSS：Anchor Position
date: 2023-09-21
updated: 2026-12-26
topic: 前端
tags:
  - css
summary: 讓一個元素貼著另一個元素定位，不靠 JavaScript 算座標。2023 年還要開實驗旗標，現在主流瀏覽器都支援了，語法也改了不少。
keyPoints:
  - "Anchor Positioning 讓絕對定位的元素參考任意一個指定元素的位置和尺寸，不限於父層。"
  - "用 anchor-name 命名錨點，再用 position-anchor 指定要貼哪一個。"
  - "position-try-fallbacks 可以在空間不夠時自動換到另一側。"
faq:
  - q: "還需要在 chrome://flags 開實驗功能嗎？"
    a: "不需要，Chrome、Firefox、Safari 的新版都已經支援。"
  - q: "搭配 popover 需要自己命名錨點嗎？"
    a: "用 popovertarget 開啟的 popover 會自動把那顆按鈕當成錨點，不命名也可以。"
legacyPath: /blogs/frontEnd/2023/20230921_1.html
---

做 tooltip、下拉選單時，絕對定位只能參考父層或最近的定位祖先。Anchor Positioning 讓絕對定位的元素參考任意一個指定元素的位置和尺寸，不限於父層。

2023 年寫這篇的時候它還是實驗功能，要到 `chrome://flags` 打開。我當時很期待，只怕最後只有 Chromium 支援。現在 Chrome 125、Safari 26、Firefox 147 之後都有了。

## 指定錨點

用 `anchor-name` 命名錨點，再用 `position-anchor` 指定要貼哪一個。名稱要用 `--` 開頭。

```html
<button popovertarget="tooltip" class="anchor">Anchor</button>
<div id="tooltip" class="tooltip" popover>tooltip content</div>
```

```css
.anchor {
  anchor-name: --target;
}

.tooltip {
  position-anchor: --target;
  position-area: top;
  margin: 0;
}
```

`position-area` 把錨點周圍想成九宮格，`top`、`bottom`、`left`、`right` 或 `bottom right` 直接指定放哪一格。`margin: 0` 是因為 popover 預設用 `margin: auto` 置中，不清掉位置會跑掉。

想對齊得更細，用 `anchor()` 函式，取錨點某一邊的座標：

```css
.tooltip {
  position-anchor: --target;
  inset: auto;
  margin: 0;
  bottom: anchor(top);
  left: anchor(center);
  translate: -50% 0;
}
```

用 `popovertarget` 開啟的 popover 會自動把那顆按鈕當成錨點，用 `position-area` 時不命名也可以。[Popover API] 和它很搭。

## 空間不夠就換邊

tooltip 放上面，捲到頂的時候就跑出畫面外了。`position-try-fallbacks` 可以在空間不夠時自動換到另一側：

```css
.tooltip {
  position-anchor: --target;
  position-area: top;
  margin: 0;
  position-try-fallbacks: flip-block;
}
```

`flip-block` 上下翻，`flip-inline` 左右翻。需要更特別的備案，可以用 `@position-try` 自己定義：

```css
@position-try --below-right {
  position-area: bottom right;
}

.tooltip {
  position-try-fallbacks: flip-block, --below-right;
}
```

捲動時位置會自己跟著錨點走，不用另外設定。錨點整個捲出畫面時想把提示藏起來，可以用 `position-visibility: anchors-visible`。

## 尺寸也能跟錨點

```css
.menu {
  min-width: anchor-size(width);
}
```

下拉選單至少和按鈕一樣寬。

要支援舊瀏覽器的話，用 `@supports (anchor-name: --a)` 包起來，外面給一個簡單的固定位置。能少寫很多定位用的 JavaScript，是我當時最期待的地方。更多例子看 [MDN 的 Anchor positioning]。

---
訂正：舊版的 anchor 屬性、anchor-default、anchor-scroll、@position-fallback 都已改名或移除，照抄不會動。

[Popover API]: /articles/html-popover-api
[MDN 的 Anchor positioning]: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Using
