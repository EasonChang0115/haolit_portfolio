---
title: 演算法與氣泡排序法
date: 2020-02-20
updated: 2026-12-26
topic: 演算法
tags:
  - algorithm
  - javascript
summary: 先用一杯柳橙汁講什麼是演算法，再看時間和空間複雜度怎麼估，最後用氣泡排序練一次：原版、加上提早結束的版本，和它們各要比幾次。
keyPoints:
  - "Big O 描述的是資料量變大時，步驟數成長的上限。"
  - "只要某一輪完全沒有交換，就代表已經排好，可以直接結束。"
faq:
  - q: "什麼是演算法？"
    a: "有輸入、有輸出，中間是一串明確、有限、做得到的步驟。"
  - q: "氣泡排序的時間複雜度是多少？"
    a: "平均和最壞都是 O(n²)；加上提早結束之後，資料本來就排好時是 O(n)。"
legacyPath: /blogs/algorithm/2020/20200220_1.html
---

排序和搜尋是處理資料最基本的動作了，挑對方法可以替 CPU 省下很多力氣。先把演算法的幾個名詞講一下，再從最簡單的氣泡排序開始。

## 演算法

演算法就是：有輸入、有輸出，中間是一串明確、有限、做得到的步驟。

- 明確：每一步要做什麼沒有模糊空間，同樣的輸入會得到同樣的結果。（刻意使用亂數的演算法是另一回事。）
- 有限：走完有限的步驟一定會停。
- 做得到：每一步都是可以實際執行的基本操作。

寫法沒有規定，程式語言、數學式，乃至於「加入一湯匙的醬油」都可以是一個步驟。課本上常看到這種格式：

```
相加兩個數字 a 和 b:

step 1 − 開始
step 2 − 輸入 a 和 b
step 3 − a + b -> c
step 4 − 顯示 c
step 5 − 停止
```

其實生活裡到處都是，做菜、SOP、工廠製程都算。比如說我今天想喝一杯柳橙汁，輸入是幾顆柳橙，中間可能經過果汁機，或是一隻強而有力的手，最後順利拿到果汁，中間那段過程就是演算法。

```
柳橙汁製作:

step 1 − 柳橙剝皮
step 2 − 丟入果汁機
step 3 − 若不想喝純果汁就加一杯水
step 4 − 若想喝甜一點就加一匙糖
step 5 − 蓋上蓋子，啟動
step 6 − 打勻後關閉開關
step 7 − 倒到杯子裡
step 8 − 完成
```

![示意圖：柳橙經過演算法一步步處理後變成柳橙汁](/images/posts/bubble-sort-and-complexity/01.svg)

## 時間複雜度

同一個問題有很多解法，要怎麼比？跑一次計時會被機器快慢影響，所以改算「步驟數」：輸入有 n 筆，大概要做幾步。

Big O 描述的是資料量變大時，步驟數成長的上限。係數和比較低次的項會丟掉，因為 n 很大的時候它們不太重要，`3n² + 5n` 就寫成 O(n²)。另外還有 Ω（下限）和 Θ（上下限同時成立），平常聊天講的多半是 O。

### O(1)

步驟數跟輸入大小無關。

```javascript
function printValue(n) {
  console.log(n);
}
```

### O(n)

n 多大就跑幾次。

```javascript
function printValues(n) {
  for (let i = 1; i <= n; i++) {
    console.log(i);
  }
}
```

### O(n²)

迴圈裡面再包一層迴圈，下面的氣泡排序就是。

![圖表：O(1)、O(log n)、O(n)、O(n log n)、O(n²)、O(2ⁿ) 的步驟數成長曲線](/images/posts/bubble-sort-and-complexity/02.svg)

## 空間複雜度

算法一樣，只是改算「額外用了多少記憶體」。

下面這個迴圈跑再多次，用到的變數都是固定幾個，空間是 O(1)：

```javascript
function sum(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}
```

這個會生出長度 n 的陣列，空間是 O(n)：

```javascript
function range(n) {
  const list = [];
  for (let i = 1; i <= n; i++) {
    list.push(i);
  }
  return list;
}
```

## 氣泡排序（Bubble Sort）

想像翻字典的時候，整本完全沒有照順序排，要一頁一頁找，字典又有上千頁，小學國語作業大概要整整寫一個晚上。所以排序很重要，而排序方法有好幾種，複雜度都不一樣。

假設有一串亂掉的數字要從小排到大，最直覺的做法是：從第一個開始跟右邊那個比，左邊比較大就交換，一路比到底。第一輪結束，最大的一定跑到最後面。接著再從頭來一次。數字像氣泡一樣慢慢浮到該去的位置，所以叫氣泡排序。

![示意圖：氣泡排序第一輪，逐一比較相鄰的數字，最後 9 移到最右邊](/images/posts/bubble-sort-and-complexity/03.svg)

跑完第 a 輪，最後面 a 個一定是對的。

```javascript
function bubbleSort(data) {
  const length = data.length;
  for (let i = 0; i < length - 1; i++) {
    // 最後 i 個已經排好了，不用再比
    for (let j = 0; j < length - i - 1; j++) {
      if (data[j] > data[j + 1]) {
        [data[j], data[j + 1]] = [data[j + 1], data[j]];
      }
    }
  }
  return data;
}

console.log(bubbleSort([5, 2, 8, 1, 9, 3])); // [ 1, 2, 3, 5, 8, 9 ]
```

比較次數是 (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2，所以是 O(n²)。這個版本很死心眼，就算陣列早就排好了，該比的一次也不會少。

### 提早收工

只要某一輪完全沒有交換，就代表已經排好，可以直接結束。加一個變數記錄就好：

```javascript
function bubbleSort(data) {
  const length = data.length;
  for (let i = 0; i < length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < length - i - 1; j++) {
      if (data[j] > data[j + 1]) {
        [data[j], data[j + 1]] = [data[j + 1], data[j]];
        swapped = true;
      }
    }
    if (!swapped) break; // 這一輪完全沒交換，代表排好了
  }
  return data;
}
```

本來就排好的資料，比一輪就結束。倒過來排的資料，每一輪照樣得跑完。平均和最壞都是 O(n²)；加上提早結束之後，資料本來就排好時是 O(n)。

實務上排陣列直接用 `toSorted()` 或 `sort()`，記得給比較函式，不然數字會被當字串排：`[10, 9, 1].sort()` 得到的是 `[1, 10, 9]`。氣泡排序的價值在拿來理解「比較、交換、輪次」和怎麼數步驟。

訂正：原本兩段排序程式把 `data[j + 1]` 寫成 `data[j + i]`，排不出正確結果。

參考資料：

1. [演算法筆記](https://web.ntnu.edu.tw/~algo/)
2. [Key features of an algorithm](https://tutorialink.com/ds/key-features-of-an-algorithm.ds)
