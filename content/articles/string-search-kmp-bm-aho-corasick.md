---
title: KMP（Knuth-Morris-Pratt）、BM（Boyer-Moore）和 Aho-Corasick algorithm 比較
date: 2024-01-29
updated: 2026-12-26
topic: 演算法
tags:
  - algorithm
  - javascript
summary: 三種字串搜尋演算法各自怎麼跳過不必要的比對，附上 JavaScript 實作和在兩百萬字上跑出來的時間。只找一個字串的話，內建的 indexOf 就贏了；要一次找很多個，Aho-Corasick 才看得出威力。
keyPoints:
  - "只找一個固定字串，用 indexOf 或 includes 就好。"
  - "pattern 一多，KMP 和 BM 的時間跟著個數往上疊，Aho-Corasick 只要掃一遍文字。"
faq:
  - q: "要找一個字串，需要自己寫 KMP 或 BM 嗎？"
    a: "只找一個固定字串，用 indexOf 或 includes 就好。"
  - q: "什麼時候用 Aho-Corasick？"
    a: "要在同一段文字裡一次找很多個字串的時候，例如敏感詞過濾。"
legacyPath: /blogs/algorithm/2024/20240129_1.html
---

KMP、BM 和 Aho-Corasick 是做字串搜尋時常被提到的三個演算法。原理和歷史網路上很多，我比較想知道的是：實際跑起來差多少？各自適合什麼場景？

![照片：手持放大鏡閱讀書頁](/images/posts/string-search-kmp-bm-aho-corasick/01.jpg)

最土的寫法是從文字的每一個位置開始，一個字一個字比，錯了就往後移一格重來。三個演算法都在想同一件事：剛剛比過的東西，能不能不要再比一次？

- KMP 先幫 pattern 算一張表，比錯時 pattern 往後滑，文字的指標不回頭。
- BM（Boyer-Moore）從 pattern 的尾巴往前比，比錯時查兩張表，能跳多遠就跳多遠。
- Aho-Corasick 把很多個 pattern 做成一棵 trie，文字掃一遍就全部找完。

## KMP

重點是 `next` 表：`next[i]` 代表 `pattern` 的前 `i + 1` 個字裡，「開頭」和「結尾」最長有幾個字一樣。比錯的時候，已經對上的部分有一段可以直接沿用。

```javascript
function buildNext(pattern) {
  const next = new Array(pattern.length).fill(0);
  let len = 0;
  for (let i = 1; i < pattern.length; i++) {
    while (len > 0 && pattern[i] !== pattern[len]) len = next[len - 1];
    if (pattern[i] === pattern[len]) len++;
    next[i] = len;
  }
  return next;
}

function kmpSearch(text, pattern) {
  if (pattern === '') return 0;
  const next = buildNext(pattern);
  let j = 0;
  for (let i = 0; i < text.length; i++) {
    while (j > 0 && text[i] !== pattern[j]) j = next[j - 1];
    if (text[i] === pattern[j]) j++;
    if (j === pattern.length) return i - j + 1;
  }
  return -1;
}
```

`i` 只會往前走，`j` 退回去的總次數不會超過前進的次數，所以是 O(n + m)，n 是文字長度，m 是 pattern 長度。

## Boyer-Moore

BM 從尾巴比起。假設文字上這個字根本不在 pattern 裡，那整個 pattern 可以直接跨過它。

它有兩張表。bad character 看的是「文字上比錯的那個字，在 pattern 裡最後出現在哪」；good suffix 看的是「已經比對成功的尾巴，在 pattern 裡別的地方有沒有」。兩個建議的位移取大的那個。

```javascript
// 每個字元在 pattern 裡最後出現的位置
function buildBadChar(pattern) {
  const last = new Map();
  for (let i = 0; i < pattern.length; i++) last.set(pattern[i], i);
  return last;
}

// shift[j + 1]：pattern[j] 比對失敗時，可以往後移幾格
function buildGoodSuffix(pattern) {
  const m = pattern.length;
  const shift = new Array(m + 1).fill(0);
  const border = new Array(m + 1).fill(0);
  let i = m;
  let j = m + 1;
  border[i] = j;

  // 情況一：比對成功的尾巴，在 pattern 前面還有一份
  while (i > 0) {
    while (j <= m && pattern[i - 1] !== pattern[j - 1]) {
      if (shift[j] === 0) shift[j] = j - i;
      j = border[j];
    }
    i--;
    j--;
    border[i] = j;
  }

  // 情況二：只有尾巴的一部分，剛好等於 pattern 的開頭
  j = border[0];
  for (i = 0; i <= m; i++) {
    if (shift[i] === 0) shift[i] = j;
    if (i === j) j = border[j];
  }
  return shift;
}

function bmSearch(text, pattern) {
  const m = pattern.length;
  if (m === 0) return 0;
  const last = buildBadChar(pattern);
  const shift = buildGoodSuffix(pattern);

  let start = 0;
  while (start <= text.length - m) {
    let j = m - 1;
    while (j >= 0 && pattern[j] === text[start + j]) j--;
    if (j < 0) return start;

    const badChar = j - (last.get(text[start + j]) ?? -1);
    start += Math.max(badChar, shift[j + 1]);
  }
  return -1;
}
```

good suffix 這張表是最容易寫錯的地方。我原本那版在某些輸入會算出 0 格，程式就卡在原地出不來。寫完這種東西，拿隨機字串跟 `indexOf` 對答案是最便宜的檢查。

找第一個符合的位置通常很快；但如果要找出全部位置，而文字又高度重複，基本版的最壞情況是 O(nm)，要再加 [Galil rule](https://en.wikipedia.org/wiki/Boyer%E2%80%93Moore_string-search_algorithm#The_Galil_rule) 才能壓回線性。

## Aho-Corasick

可以想成「很多個 pattern 版的 KMP」。先建 trie，再幫每個節點找 `fail` 指標：走不下去的時候，退到目前這段文字的最長後綴所在的節點，不用回頭重讀文字。

```javascript
function createNode() {
  return { children: new Map(), fail: null, output: [] };
}

function buildAutomaton(patterns) {
  const root = createNode();

  // 1. 先把所有 pattern 放進 trie
  for (const pattern of patterns) {
    let node = root;
    for (const char of pattern) {
      if (!node.children.has(char)) node.children.set(char, createNode());
      node = node.children.get(char);
    }
    node.output.push(pattern);
  }

  // 2. 一層一層（BFS）補上 fail 指標
  const queue = [];
  for (const child of root.children.values()) {
    child.fail = root;
    queue.push(child);
  }
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (const [char, child] of node.children) {
      let fail = node.fail;
      while (fail && !fail.children.has(char)) fail = fail.fail;
      child.fail = fail ? fail.children.get(char) : root;
      // fail 指到的節點如果是某個字的結尾，這裡也算找到
      child.output.push(...child.fail.output);
      queue.push(child);
    }
  }
  return root;
}

function acSearch(text, root) {
  const found = [];
  let node = root;
  let i = 0;
  for (const char of text) {
    while (node !== root && !node.children.has(char)) node = node.fail;
    node = node.children.get(char) ?? root;
    i += char.length;
    for (const pattern of node.output) {
      found.push({ pattern, index: i - pattern.length });
    }
  }
  return found;
}
```

用 `ushers` 找 `he`、`she`、`his`、`hers`：

```javascript
acSearch('ushers', buildAutomaton(['he', 'she', 'his', 'hers']));
// she @ 1、he @ 2、hers @ 2
```

`he` 藏在 `she` 裡面也找得到，靠的是建表時把 `fail` 節點的結果併過來。

## 跑起來差多少

環境是 Apple M2 Pro、Node.js 26，文字長度兩百萬，每個情境跑 9 次取中位數。Aho-Corasick 的時間包含建表。數字換一台機器就不一樣，看相對大小就好。

單一 pattern：

| 情境 | KMP | BM | Aho-Corasick | indexOf |
| ---- | ---- | ---- | ---- | ---- |
| 隨機小寫字母，pattern 長 10 | 4.1 ms | 11.7 ms | 57.8 ms | 0.5 ms |
| 隨機小寫字母，pattern 長 100000 | 6.1 ms | 5.7 ms | 73.3 ms | 0.8 ms |
| 文字是一串 a 加一個 b，pattern 是 aaaaaab | 19.1 ms | 165.9 ms | 37.2 ms | 1.4 ms |

pattern 短的時候 KMP 比 BM 快，拉到十萬字，BM 才追上來。最後一個情境 BM 很慘：每次比第一個字就失敗，卻只能移一格，等於一格一格走，每格還要查兩張表。

然後大家都輸給 `indexOf`。它是引擎用原生程式碼做的，JavaScript 手寫的版本很難追。只找一個固定字串，用 `indexOf` 或 `includes` 就好。

多個 pattern（每個長 10），KMP、BM、`indexOf` 是用迴圈一個一個找：

| pattern 數量 | KMP | BM | Aho-Corasick | indexOf |
| ---- | ---- | ---- | ---- | ---- |
| 5 | 12 ms | 35 ms | 31 ms | 2 ms |
| 20 | 67 ms | 188 ms | 52 ms | 11 ms |
| 100 | 375 ms | 1057 ms | 62 ms | 51 ms |

pattern 一多，KMP 和 BM 的時間跟著個數往上疊，Aho-Corasick 只要掃一遍文字。20 個左右它就贏過手寫的另外兩個，到 100 個時跟 `indexOf` 迴圈也差不多了，再多只會拉得更開。

## 那要選哪個

要在同一段文字裡一次找很多個字串的時候，例如敏感詞過濾。這是 Aho-Corasick 的場子。

KMP 適合文字是一段一段進來、不能回頭讀的情況，因為它的文字指標只往前。BM 的想法很漂亮，長 pattern、字元種類多時有機會跳很遠，但在 JavaScript 裡先量過再決定要不要自己寫。

訂正：原本的 Boyer-Moore 實作會卡進無窮迴圈或找錯位置，三段程式和效能數字都換掉了。
