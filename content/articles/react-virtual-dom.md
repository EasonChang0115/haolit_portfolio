---
title: React - 虛擬 DOM 與 DOM Diff
date: 2021-07-26
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - react
summary: Virtual DOM 就是用 JavaScript 物件描述畫面。這篇自己寫一個小的：建立虛擬節點、畫成真實 DOM、比較新舊兩棵樹，再把差異補上去。
keyPoints:
  - "Virtual DOM 就是用 JavaScript 物件去描述 DOM 的結構，它本身不在畫面上。"
  - "比較的是兩棵物件樹，算出差異之後才去動真實 DOM。"
faq:
  - q: "什麼是 Virtual DOM？"
    a: "Virtual DOM 就是用 JavaScript 物件去描述 DOM 的結構，它本身不在畫面上。"
  - q: "Virtual DOM 一定比直接操作 DOM 快嗎？"
    a: "不一定。手寫的 DOM 操作如果只改該改的地方，不會比較慢。"
legacyPath: /blogs/frontEnd/2021/20210726_1.html
---

Virtual DOM 已經是前端面試跟文章裡一直出現的詞了。這個概念其實很早就有，是 React 把它發揚光大。與其背定義，自己寫一個小的最快。

## Virtual DOM 是什麼？

有虛擬的，那真實的 DOM 應該就不陌生了：`createElement`、`appendChild`、`setAttribute`，JavaScript 提供的 API 讓我們可以直接操作網頁上的元素。

直接操作的麻煩在於，改動散在各處，多人協作時同一個元素可能被好幾段程式碼改，寫法又各有習慣；改得太頻繁，瀏覽器也要一直重新計算版面和重繪。

Virtual DOM 的做法是先退一步。簡單來說，就是用 JavaScript 物件去描述 DOM 的結構，它本身不在畫面上。資料變了就產生一棵新的物件樹，跟舊的比一比，只把有差的地方改到畫面上。

那它一定比直接操作 DOM 快嗎？不一定。手寫的 DOM 操作如果只改該改的地方，不會比較慢。Virtual DOM 換到的是：你只要描述「畫面長什麼樣」，不用自己追蹤每一步怎麼改。

## 產生虛擬 DOM

假設畫面上有這段：

```html
<ul id="course-list">
  <li class="course">Vue Course</li>
  <li class="course">React Course</li>
  <li class="course">Angular Course</li>
</ul>
```

用物件描述它，需要的就是標籤名稱、屬性和子節點。React 裡對應的是 [`createElement`](https://react.dev/reference/react/createElement)（平常寫 JSX 不會直接看到），這裡也寫一個：

```javascript
function createElement(tagName, attributes = {}, children = []) {
  return { tagName, attributes, children };
}

const courseList = createElement('ul', { id: 'course-list' }, [
  createElement('li', { class: 'course' }, ['Vue Course']),
  createElement('li', { class: 'course' }, ['React Course']),
  createElement('li', { class: 'course' }, ['Angular Course']),
]);
```

## 畫成真實的 DOM

遇到字串就建文字節點，遇到物件就建元素，子節點遞迴處理。

```javascript
function setAttribute(node, key, value) {
  if (key === 'style') {
    node.style.cssText = value;
  } else if (key === 'value' && ['INPUT', 'TEXTAREA'].includes(node.tagName)) {
    node.value = value;
  } else {
    node.setAttribute(key, value);
  }
}

function render(vnode) {
  if (typeof vnode === 'string') return document.createTextNode(vnode);

  const node = document.createElement(vnode.tagName);
  for (const [key, value] of Object.entries(vnode.attributes)) {
    setAttribute(node, key, value);
  }
  vnode.children.forEach((child) => node.appendChild(render(child)));
  return node;
}
```

`value` 要特別處理，因為 `input` 打過字之後，改 attribute 不會改到畫面上的值，要直接設 property。

## Diff：找出差在哪

使用者操作之後會產生新的 Virtual DOM，要怎麼知道前後差在哪？既然是樹，遞迴走訪是最直覺的。

我替舊樹的每個節點照走訪順序編號，差異就記成「第幾號節點要做什麼」。

![樹狀圖：ul 是 0 號，三個 li 和各自的文字節點依走訪順序編到 6 號](/images/posts/react-virtual-dom/01.svg)

```javascript
// 這棵子樹總共有幾個節點（包含自己）
function countNodes(vnode) {
  if (typeof vnode === 'string') return 1;
  return vnode.children.reduce((sum, child) => sum + countNodes(child), 1);
}

function diff(oldVnode, newVnode) {
  const patches = {}; // { 節點編號: [要做的事] }
  let index = 0;

  function walk(before, after) {
    const current = index++;
    const changes = [];
    const bothText = typeof before === 'string' && typeof after === 'string';

    if (after === undefined) {
      changes.push({ type: 'REMOVE' });
      index = current + countNodes(before); // 底下的節點不用看了，但編號要跳過
    } else if (bothText) {
      if (before !== after) changes.push({ type: 'TEXT', text: after });
    } else if (before.tagName !== after.tagName) {
      // 標籤不同（或一邊是文字），整棵換掉
      changes.push({ type: 'REPLACE', vnode: after });
      index = current + countNodes(before);
    } else {
      const attributes = {};
      const keys = Object.keys({ ...before.attributes, ...after.attributes });
      for (const key of keys) {
        if (before.attributes[key] !== after.attributes[key]) {
          attributes[key] = after.attributes[key]; // undefined 代表拿掉
        }
      }
      if (Object.keys(attributes).length > 0) {
        changes.push({ type: 'ATTRIBUTES', attributes });
      }

      before.children.forEach((child, i) => walk(child, after.children[i]));

      // 新的比舊的多出來的部分
      const added = after.children.slice(before.children.length);
      if (added.length > 0) changes.push({ type: 'APPEND', vnodes: added });
    }

    if (changes.length > 0) patches[current] = changes;
  }

  walk(oldVnode, newVnode);
  return patches;
}
```

容易漏的有兩個地方。整棵子樹被移除或換掉時，它底下的編號要跳過，不然後面全部對錯人；新的 `children` 比舊的長時，多出來的要另外記，只走舊的那幾個是看不到它們的。

## Patch：把差異補上去

```javascript
function patch(root, patches) {
  // 動手改之前，先照同樣的順序把真實節點記下來，之後增刪才不會讓編號跑掉
  const nodes = [];
  (function collect(node) {
    nodes.push(node);
    node.childNodes.forEach(collect);
  })(root);

  for (const [index, changes] of Object.entries(patches)) {
    const node = nodes[index];
    for (const change of changes) {
      switch (change.type) {
        case 'ATTRIBUTES':
          for (const [key, value] of Object.entries(change.attributes)) {
            if (value === undefined) node.removeAttribute(key);
            else setAttribute(node, key, value);
          }
          break;
        case 'TEXT':
          node.textContent = change.text;
          break;
        case 'APPEND':
          change.vnodes.forEach((vnode) => node.appendChild(render(vnode)));
          break;
        case 'REPLACE':
          node.replaceWith(render(change.vnode));
          break;
        case 'REMOVE':
          node.remove();
          break;
      }
    }
  }
}
```

比較的是兩棵物件樹，算出差異之後才去動真實 DOM。串起來跑一次：第一個 `li` 換 class 和文字，拿掉第三個。

```javascript
const newCourseList = createElement('ul', { id: 'course-list' }, [
  createElement('li', { class: 'course2' }, ['Vue3 Course']),
  createElement('li', { class: 'course' }, ['React Course']),
]);

const element = render(courseList);
document.body.appendChild(element);

const patches = diff(courseList, newCourseList);
console.log(patches);
patch(element, patches);
console.log(document.body.innerHTML);
```

```
{
  "1": [{ "type": "ATTRIBUTES", "attributes": { "class": "course2" } }],
  "2": [{ "type": "TEXT", "text": "Vue3 Course" }],
  "5": [{ "type": "REMOVE" }]
}
<ul id="course-list"><li class="course2">Vue3 Course</li><li class="course">React Course</li></ul>
```

## 跟 React 差多遠

差很遠，但骨架看得出來。React 的比較也看元素型別，[型別不同就整棵重建](https://react.dev/learn/preserving-and-resetting-state)。

這個小版本最大的缺點在清單：它只看位置。在最前面插一筆，它會認為每一筆都改了。React 要你在清單上給 [`key`](https://react.dev/learn/rendering-lists#why-does-react-need-keys)，就是為了認出「這筆是原本那筆，只是換了位置」。所以 `key` 要用資料本身穩定的 id，不要用陣列的 index。

事件、元件、state 這裡都沒有。不過看完應該能理解，框架做的事拆開來就是這些步驟。

訂正：原本的 diff 程式會因為修改 `const` 和使用未宣告的變數而中斷，程式碼整份換成跑得起來的版本。

參考資料：

1. [前端工程：進階大師指南](https://www.books.com.tw/products/0010888346)
2. [Building a Simple Virtual DOM from Scratch - Jason Yu](https://www.youtube.com/watch?v=85gJMUEcnkc)
3. [Virtual DOM 概述](https://cythilya.github.io/2017/03/31/virtual-dom/)
