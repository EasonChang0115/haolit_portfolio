---
title: HTML Popover API
date: 2023-09-18
updated: 2026-12-26
topic: 前端
tags:
  - css
summary: 彈出視窗、下拉選單以前要靠 JavaScript，現在加一個 popover 屬性就有。整理 auto 和 manual、控制按鈕、背景樣式、動畫和事件。
keyPoints:
  - "在元素上加 popover 屬性，再用按鈕的 popovertarget 指到它，不寫 JavaScript 就能開關。"
  - "popover 預設是 auto，按 Esc 或點外面就會關閉。"
  - "popover 不是 modal，需要擋住背後操作時要用 dialog 的 showModal。"
faq:
  - q: "popover 可以做進出場動畫嗎？"
    a: "可以，用 @starting-style 加上 transition-behavior: allow-discrete。"
  - q: "auto 和 manual 差在哪？"
    a: "auto 會在點外面、按 Esc 或打開另一個 auto popover 時關閉，manual 只能由按鈕或程式關閉。"
legacyPath: /blogs/frontEnd/2023/20230918_1.html
---

以前要用 JavaScript 做的彈出和覆蓋視窗，現在用 HTML 的 Popover API 就能實現。2023 年寫的時候還算新功能，現在主流瀏覽器都支援了。

## 最小範例

```html
<button popovertarget="tip">打開</button>
<div popover id="tip">
  <p>Hello, world!</p>
  <button popovertarget="tip" popovertargetaction="hide">關閉</button>
</div>
```

在元素上加 `popover` 屬性，再用按鈕的 `popovertarget` 指到它，不寫 JavaScript 就能開關。打開的 popover 會放到最上層（top layer），不用再跟 `z-index` 打架。

## 屬性

`popover`：

- `auto`（預設）：按 `Esc` 或點外面就會關閉，打開另一個 `auto` 時前一個也會關。
- `manual`：只能由按鈕或程式關閉。
- `hint`：給提示框用，打開時不會把 `auto` 的關掉。支援度比較新，使用前查一下。

`popovertargetaction`：`toggle`（預設）、`show`、`hide`。

## 樣式

預設就置中在畫面中間，有一個邊框。改外觀和背景：

```css
#tip:popover-open {
  border: none;
  box-shadow: 0 0 8px #555;
}

#tip::backdrop {
  background-color: rgb(0 0 0 / 0.5);
}
```

`::backdrop` 是它背後那一層，可以做遮罩或模糊。但看起來像 modal 不代表是 modal：popover 不擋背後的操作，需要擋住時要用 `<dialog>` 的 `showModal()`。

想讓它貼著按鈕出現，看 [Anchor Position]。

## 動畫

popover 關著時是 `display: none`，以前的解法是只用 `@keyframes` 做淡入。現在進場和退場都能做：

```css
[popover] {
  opacity: 0;
  transition:
    opacity 0.3s,
    display 0.3s allow-discrete,
    overlay 0.3s allow-discrete;

  &:popover-open {
    opacity: 1;

    @starting-style {
      opacity: 0;
    }
  }
}
```

`@starting-style` 給「剛出現那一刻」的起始值。`allow-discrete` 讓 `display` 等動畫跑完才切換。`overlay` 目前只有 Chromium 系支援，其他瀏覽器退場時會直接從最上層拿掉，不影響功能。

## 用 JavaScript 控制

```javascript
const popover = document.getElementById('tip')

popover.addEventListener('beforetoggle', (event) => {
  console.log('切換前', event.oldState, '->', event.newState)
})
popover.addEventListener('toggle', (event) => {
  console.log('切換後', event.newState)
})

popover.showPopover()
popover.hidePopover()
popover.togglePopover()
```

`beforetoggle` 在畫面變化之前觸發，`toggle` 在之後。`toggle` 是排隊發送的，同一段程式裡連續開關多次，只會收到一次最後結果。

過去要用複雜方法做的東西，原生越來越支援。對已經定型的工程師來說，追起來也是很辛苦。

---
訂正：舊版的置中樣式寫了無效的 translate，事件範例混入 TypeScript 語法。

[Anchor Position]: /articles/css-anchor-position
