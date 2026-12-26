---
title: 我的第一個 P5.js 入門
date: 2021-06-05
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - p5.js
summary: p5.js 把很多繁瑣的 canvas 操作藏起來，用 setup() 和 draw() 就能開始畫。這篇介紹這兩個函式、幾個常用變數，再做一個粒子煙火的小例子。
keyPoints:
  - "p5.js 的 setup() 只執行一次，draw() 會一直重複執行。"
  - "mouseX、mouseY 是滑鼠在畫布上的座標，windowWidth、windowHeight 是瀏覽器視窗的大小。"
  - "p5.js 2.x 改掉了一些 1.x 的寫法，抄範例時要先看它是哪一版。"
faq:
  - q: "p5.js 的 setup() 和 draw() 差在哪裡？"
    a: "setup() 在開始時執行一次，用來做初始化；draw() 會不斷重複執行，用來更新畫面和做動畫。"
  - q: "為什麼我的圖案會留下一整條軌跡？"
    a: "畫布不會自己清掉上一張畫面，在 draw() 開頭呼叫 background() 就會蓋掉。"
legacyPath: /blogs/other/2021/20210605_1.html
---

越來越多人透過網站或行動裝置了解世界，有趣的小操作或介面動畫，讓網頁不再只是呈現資料的媒介。讓網站變成一個藝術、一個透過作品說故事的地方。p5.js 把很多繁瑣的 `<canvas>` 操作藏起來，看著 API 文件就可以很輕鬆地在畫布上創作。希望跟著吳哲宇老師的課程，我能在網頁的世界探索更多可能。

p5.js 是很棒的繪圖函式庫，2D、3D 都行，數據圖表、遊戲、物理模擬都做得出來。

## 從範例開始

```javascript
function setup() {
  createCanvas(windowWidth, windowHeight);
  background(100);
}

function draw() {
  ellipse(mouseX, mouseY, 20, 20);
}
```

`setup()` 和 `draw()` 是 p5.js 必不可少的兩個函式。跑起來之後，畫面會一直照著滑鼠座標畫圓。

`setup()` 是做初始化的地方，整個程式只會執行一次。`createCanvas(寬, 高)` 通常就放在這裡，沒呼叫的話畫布預設是 100 × 100。

`draw()` 會不斷執行，所有動畫和畫面更新都寫在這裡。就因為它一直更新畫面，看起來才像動畫。

上面的範例只在 `setup()` 裡塗了一次背景，所以畫過的圓會留下來。把 `background(100)` 搬到 `draw()` 的第一行，就只剩一個跟著滑鼠跑的圓。`background()` 可以傳灰階、RGB、色碼，也可以傳一張[圖片](https://p5js.org/reference/p5/loadImage/)。

## 幾個內建變數

不用宣告就能用：

- `windowWidth`、`windowHeight`：瀏覽器視窗的寬高。
- `mouseX`、`mouseY`：滑鼠在畫布上的位置。
- `frameCount`：`draw()` 執行到第幾次了。
- `mouseIsPressed`：滑鼠是不是按著，布林值。

其他像矩形、邊框顏色，都可以在 [p5.js 參考文件](https://p5js.org/reference/)查到。

## 粒子煙火

我的第一個作品是[粒子煙火秀](https://openprocessing.org/sketch/1212279)：利用 `draw()` 一直重畫的特性，在畫面上不斷畫出粒子，再把太小的粒子淘汰掉。下面是照同樣想法寫的簡短版本，按住滑鼠會在游標的位置放煙火：

```javascript
let particles = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
}

function draw() {
  background(20, 20, 30);

  if (mouseIsPressed || frameCount % 45 === 1) {
    const x = mouseIsPressed ? mouseX : random(width);
    const y = mouseIsPressed ? mouseY : random(height * 0.6);
    const hue = color(random(100, 255), random(100, 255), random(100, 255));
    for (let i = 0; i < 30; i++) {
      const angle = random(TWO_PI);
      const speed = random(1, 4);
      particles.push({
        x,
        y,
        vx: cos(angle) * speed,
        vy: sin(angle) * speed,
        size: random(6, 12),
        color: hue,
      });
    }
  }

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05; // 重力
    p.size *= 0.96;
    fill(p.color);
    circle(p.x, p.y, p.size);
  }

  // 太小的粒子就淘汰，陣列才不會一直變大
  particles = particles.filter((p) => p.size > 1);
}
```

只靠原生 canvas 的話，要自己用 `requestAnimationFrame` 或 `setInterval()` 控制什麼時候畫，有些圖形還得在 `save()` 和 `restore()` 之間搬座標系，麻煩又乏味。p5.js 讓人可以專心在作品的設計上。

## 版本

寫這次更新時 p5.js 最新是 2.x。這篇的程式在 1.x 和 2.x 都能跑，但兩版有不相容的地方，例如 2.x 的 `loadImage()` 回傳 Promise，要用 `await` 等它。網路上很多舊範例是 1.x 寫的，跑不起來先看版本。

會想學 p5.js，也是想在未來的網頁上做出更多有趣的互動，加強和使用者的連結，希望透過[互動藝術程式創作入門](https://hahow.in/courses/5d1ba52a0d5f3b0021dbb996) 這門課實現更多可能。
