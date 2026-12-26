---
title: P5.js 常用繪圖工具
date: 2021-06-07
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - p5.js
summary: p5.js 畫橢圓、弧、矩形、三角形和自訂形狀的方法，還有常用的內建常數與變數。最後用這些形狀拼一張會動的臉。
keyPoints:
  - "ellipse() 的第三、第四個參數是整個橢圓的寬和高，不是半徑。"
  - "arc() 的角度從右側的三點鐘方向開始，順時針增加。"
  - "多邊形要用 beginShape()、vertex() 和 endShape() 組出來。"
faq:
  - q: "p5.js 的 arc() 不給 mode 會畫成什麼樣子？"
    a: "填色是扇形，但邊線只畫圓弧，不會畫兩條半徑。"
  - q: "rect() 可以改成從中心點畫嗎？"
    a: "可以，先呼叫 rectMode(CENTER)，預設值是 CORNER。"
legacyPath: /blogs/other/2021/20210607_1.html
---

圖形是組成畫面最基本的要素。矩形、圓形、三角形，透過旋轉、縮放、變形、重複繪製，就能做出獨一無二的作品。這篇介紹幾個常用的幾何圖形 API，其他的在 [p5.js 參考文件](https://p5js.org/reference/)都查得到。

點（`point()`）和線（`line()`）給座標就好，下面是有面積的形狀。

![用 p5.js 畫出的橢圓、兩種弧形、圓角矩形、三角形和五邊形](/images/posts/p5js-drawing-tools/01.png)

## 橢圓

```javascript
ellipse(x, y, w, h);
```

`(x, y)` 是圓心，`w`、`h` 是整個橢圓的寬和高。沒給 `h`，或 `h` 跟 `w` 一樣，就是圓形；只想畫圓也可以用 `circle(x, y, d)`。`(x, y)` 代表什麼可以用 `ellipseMode()` 改，參數是 `CENTER`（預設）、`RADIUS`、`CORNER`、`CORNERS`。

## 弧

```javascript
arc(x, y, w, h, start, stop, mode);
```

`start`、`stop` 預設用弧度（`angleMode(DEGREES)` 可以改成角度）。0 在右邊三點鐘方向，順時針增加，所以 `0` 到 `PI` 畫出來是下半圓。

`mode` 不給的話，填色是扇形，邊線只有圓弧。另外三種是 `OPEN`（填色用弦封起來，弦不畫線）、`CHORD`（弦也畫線）、`PIE`（連到圓心的扇形，邊線完整）。

## 矩形

```javascript
rect(x, y, w, h, tl, tr, br, bl);
```

從左上角 `(x, y)` 畫一個寬 `w`、高 `h` 的矩形。沒給 `h` 就用 `w` 畫正方形，也可以用 `square()`。後面四個是四個角的圓角半徑，只給一個就套到全部。想從中心點畫就用 `rectMode(CENTER)`。

## 三角形

```javascript
triangle(x1, y1, x2, y2, x3, y3);
```

三角形很簡單，給三個點就畫出來了。

## 自訂形狀

多邊形就不是一個函式能解決的，要把頂點一個個放進 `beginShape()` 和 `endShape()` 之間：

```javascript
beginShape(); // 圖形起點
vertex(500, 205);
vertex(560, 250);
vertex(540, 320);
vertex(460, 320);
vertex(440, 250);
endShape(CLOSE); // 給 CLOSE 才會把圖形封起來
```

曲線也做得到。這裡兩個版本寫法不一樣：1.x 用 `curveVertex()`，2.x 改成 `splineVertex()`。

## 常用的內建常數和變數

常數：

| 常數 | 用途 |
| --- | --- |
| `PI`、`HALF_PI`、`QUARTER_PI`、`TWO_PI` | π 和它的一半、四分之一、兩倍 |
| `DEGREES`、`RADIANS` | 給 `angleMode()` 切換單位 |
| `CENTER`、`RADIUS`、`CORNER`、`CORNERS` | 給 `ellipseMode()`、`rectMode()` 決定座標怎麼解讀 |
| `CLOSE` | 給 `endShape()`，把終點連回起點 |

變數：

| 變數 | 意思 |
| --- | --- |
| `width`、`height` | 畫布大小 |
| `windowWidth`、`windowHeight` | 瀏覽器視窗大小 |
| `frameCount` | `draw()` 跑了幾次 |
| `mouseX`、`mouseY` | 滑鼠座標 |
| `pmouseX`、`pmouseY` | 上一個影格的滑鼠座標 |
| `mouseIsPressed` | 滑鼠是否按著 |
| `mouseButton` | 按的是哪個鍵。1.x 是 `LEFT`、`CENTER`、`RIGHT` 其中一個值，2.x 是 `{ left, center, right }` 物件 |

## 拼一張臉

我當時用幾何圖形加上 `vertex` 組合畫了[卡通的自畫像](https://openprocessing.org/sketch/1212636)，再用滑鼠座標和 `frameCount` 做動畫。這裡寫一個簡化的版本示範同樣的招式：眼珠跟著滑鼠，嘴巴自己開合。

```javascript
function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(180, 215, 235);
  noStroke();

  // 臉
  fill(255, 220, 190);
  ellipse(200, 220, 220, 250);

  // 頭髮：用頂點圍出一個多邊形
  fill(60, 45, 40);
  beginShape();
  vertex(90, 190);
  vertex(105, 100);
  vertex(175, 70);
  vertex(270, 85);
  vertex(312, 190);
  vertex(270, 145);
  vertex(230, 165);
  vertex(190, 135);
  vertex(150, 165);
  vertex(120, 145);
  endShape(CLOSE);

  // 眼白
  fill(255);
  circle(160, 210, 46);
  circle(240, 210, 46);

  // 眼珠跟著滑鼠，但限制在眼白裡
  fill(30);
  const dx = constrain((mouseX - 200) / 15, -10, 10);
  const dy = constrain((mouseY - 210) / 15, -10, 10);
  circle(160 + dx, 210 + dy, 18);
  circle(240 + dx, 210 + dy, 18);

  // 嘴巴用 frameCount 做開合
  const open = 20 + sin(frameCount * 0.05) * 12;
  fill(190, 80, 80);
  arc(200, 275, 80, open * 2, 0, PI, CHORD);
}
```

*更正：舊版說 `arc()` 預設是 `OPEN`、從左邊開始畫，實際上角度是從右邊開始順時針算，不給 `mode` 的填色也和 `OPEN` 不同。*
