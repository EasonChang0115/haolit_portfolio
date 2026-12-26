---
title: 5 個 CSS 需要知道的功能
date: 2023-09-10
updated: 2026-12-26
topic: 前端
tags:
  - css
summary: clamp、scroll snap、inset、:has、:is，五個能少寫很多 CSS 甚至 JavaScript 的功能，各配一段可以直接貼的範例。
keyPoints:
  - "clamp(最小值, 理想值, 最大值) 一行就能把一個值限制在範圍裡。"
  - ":has() 讓你依照元素裡面或後面有什麼，來決定這個元素的樣式。"
  - ":is() 可以把一串選擇器合併寫，它的權重取清單裡最高的那一個。"
faq:
  - q: ":has() 是父層選取器嗎？"
    a: "可以拿來選父層，但它更廣，只要符合相對條件就成立，包括後面的兄弟元素。"
  - q: "做輪播一定要用 JavaScript 嗎？"
    a: "停靠對齊這件事用 CSS scroll snap 就能做到，需要按鈕或自動播放時才要加 JavaScript。"
legacyPath: /blogs/frontEnd/2023/20230910_1.html
---

這邊介紹幾個我不常用、甚至比較新的 CSS 功能，希望之後工作上能派上用場。現在這幾個主流瀏覽器都支援了。

## 1. clamp()

`clamp(最小值, 理想值, 最大值)` 一行就能把一個值限制在範圍裡，效果等同於 `max(最小值, min(理想值, 最大值))`。

以前這樣寫：

```css
.box {
  width: 55%;
  min-width: 200px;
  max-width: 300px;
}
```

現在：

```css
.box {
  height: 150px;
  width: clamp(200px, 55%, 300px);
  background-color: blueviolet;
}
```

字級也很常用：`font-size: clamp(1rem, 0.8rem + 1vw, 1.5rem)`，中間那項記得混一點 `rem`，使用者放大字體時才跟得上。

## 2. scroll snap

捲動停下來時，自動對齊到某個元素。父層決定方向和嚴格程度，子層決定對齊哪裡。

```html
<div class="box-wrapper">
  <div class="box"></div>
  <div class="box"></div>
  <div class="box"></div>
  <div class="box"></div>
  <div class="box"></div>
</div>
```

```css
.box-wrapper {
  display: flex;
  max-width: 400px;
  height: 150px;
  overflow-x: auto;
  border: 1px solid #333;
  scroll-snap-type: x mandatory;
}

.box {
  flex: 0 0 200px;
  background-color: blueviolet;
  scroll-snap-align: center;

  &:nth-child(odd) {
    background-color: lightblue;
  }
}
```

- `mandatory`：一定停在對齊點。`proximity`：接近才吸過去。
- `scroll-padding`（父層）和 `scroll-margin`（子層）：讓停靠位置和邊緣留點距離。
- `scroll-snap-stop: always`：滑很快時也不能跳過這一格。

內容比容器高的時候慎用 `mandatory`，可能有部分看不到。

## 3. inset

`top`、`right`、`bottom`、`left` 的簡寫。做遮罩以前要寫四行：

```css
.container {
  position: relative;
  width: 100px;
  height: 100px;
}

.mask {
  position: absolute;
  inset: 0;
}
```

寫法和 `margin` 一樣，`inset: 10px 20px` 是上下 10、左右 20。父層記得 `position: relative`。

## 4. :has()

`:has()` 讓你依照元素裡面或後面有什麼，來決定這個元素的樣式。

```css
a:has(img) {
  display: block;
}

/* 有 h5、p、.item 其中任何一個 */
article:has(h5, p, .item) {
  background-color: #ffe4e4;
}

/* 同時有 h5 和 p */
section:has(h5):has(p) {
  background-color: #e4ffe4;
}
```

必填欄位前面加星號，純 CSS 就行，不需要 JavaScript：

```css
label:has(+ input:required)::before {
  content: '*';
  color: red;
}
```

## 5. :is()

把重複的前綴合併：

```css
.container p, .container button, .container .item {
  color: blue;
}

/* 等於 */
.container :is(p, button, .item) {
  color: blue;
}
```

注意 `.container` 和 `:is` 中間有空格，少了空格意思就變成「本身是 p、button 或 .item 的 `.container`」。`:is()` 可以把一串選擇器合併寫，它的權重取清單裡最高的那一個，裡面放一個 ID，整條就變很重；不想加權重用 `:where()`。

有用 SCSS 的話可能比較少需要它，不過現在原生 CSS 也支援巢狀寫法了（上面的 `&:nth-child` 就是）。

---
訂正：舊版把 clamp 的參數順序說反、:is 說成子層選取器，範例的 absolute 拼錯。
