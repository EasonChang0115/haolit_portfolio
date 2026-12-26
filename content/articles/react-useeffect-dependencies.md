---
title: React useEffect dependencies 的觀念糾正
date: 2024-02-23
updated: 2026-12-26
topic: 前端
tags:
  - react
  - performance
  - javascript
summary: dependencies 是用來告訴 React「這個 effect 用到了哪些值」，不是單純省效能用的。我用同一個計數器，從不給陣列、空陣列、放 count 一路改到 updater function，看每一步壞在哪裡。
keyPoints:
  - "dependencies 要照著 effect 裡面實際用到的值來寫，而不是照著你希望它執行幾次來寫。"
  - "空陣列的 effect 只看得到第一次 render 那一刻的 state 和 props。"
  - "只要 effect 開了計時器、訂閱或監聽，就要回傳 cleanup 把它關掉。"
faq:
  - q: "useEffect 不給 dependencies 會怎樣？"
    a: "不給第二個參數的話，每次 render 完 effect 都會再跑一次。"
  - q: "dependencies 給空陣列，effect 就一定只執行一次嗎？"
    a: "正式環境是掛載時執行一次、卸載時清掉；開發環境開著 StrictMode 時，React 會故意多做一輪 setup 和 cleanup。"
  - q: "effect 裡讀到的 state 一直是舊的，怎麼辦？"
    a: "如果只是要用舊值算新值，把函式傳給 setState 就好；如果是要讀最新的 props 或 state、又不想讓 effect 重跑，React 19.2 之後可以用 useEffectEvent。"
legacyPath: /blogs/frontEnd/2024/20240223_1.html
---

剛開始學 hook 的時候，我對 dependencies 的理解只有「變數更新時，幫我再執行一次」。等到元件之間的互動變複雜，奇怪的問題就一個一個跑出來：明明有指定陣列，結果卻跟我想的不一樣。說到底就是我對 dependencies 還不熟。

![示意圖：useEffect(effect, deps)，effect 是要執行的函數，deps 改變時觸發](/images/posts/react-useeffect-dependencies/01.png)

初學者通常會被教說「先給空陣列就好」。那不給會怎樣？為什麼是陣列？不是空的又該放什麼？這幾個問題如果答不太出來，就用一個計數器慢慢看。

## 不給 dependencies 會怎樣？

```jsx
import { useEffect, useState } from 'react';

function App() {
  const [count, setCount] = useState(123);

  useEffect(() => {
    setInterval(() => {
      console.log(count);
      setCount(count + 1);
    }, 1000);
  });

  return <div>{count}</div>;
}
```

先猜一下 console 會印出什麼。

不給第二個參數的話，每次 render 完 effect 都會再跑一次。而這個元件每秒呼叫 `setCount`，state 一變就重新 render，render 完又開一個新的 `setInterval`，舊的沒有人關。

![主控台截圖：數值在 149 到 152 之間不斷跳動](/images/posts/react-useeffect-dependencies/02.png)

所以畫面跑越久，計時器越多，每一秒印出來的行數也越多。每個計時器手上拿的 `count` 又是它被建立那次 render 的值，數字就在那邊跳來跳去。這些計時器在元件移除之後還會繼續跑。

不給陣列本身不是錯。如果 effect 做的事情就是「每次畫面更新後同步一次」，例如把某個值寫到 `document.title`，不給陣列完全可以。出事的是這種每跑一次就多開一個東西、又沒有收掉的 effect。

`useMemo` 就不一樣了。它的重點是沿用上次算好的結果，不給陣列等於每次 render 都重算，那包這一層就沒有意義。

## 那給空陣列呢？

```jsx
useEffect(() => {
  setInterval(() => {
    console.log(count);
    setCount(count + 1);
  }, 1000);
}, []);
```

![主控台截圖：重複印出 123](/images/posts/react-useeffect-dependencies/03.png)

計時器只剩一個了，可是 console 永遠是 123，畫面停在 124。

原因是 closure。effect 只在第一次 render 之後執行，裡面的 callback 抓到的是那一次 render 的 `count`，也就是 123。之後元件重新 render 產生了新的 `count`，但這個舊的 callback 看不到，它每秒都在做 `setCount(123 + 1)`。

空陣列的 effect 只看得到第一次 render 那一刻的 state 和 props。如果對 closure 還不熟，可以先看[這篇](/articles/js-iife-and-closure)。

順便講一個很多人被嚇到的事：空陣列不代表「保證只跑一次」。正式環境是掛載時執行一次、卸載時清掉；開發環境開著 StrictMode 時，React 會故意多做一輪 setup 和 cleanup。它是在幫你檢查 cleanup 有沒有寫好，不是 bug（[官方說明](https://react.dev/reference/react/useEffect#my-effect-runs-twice-when-the-component-mounts)）。

## 把 count 放進陣列

既然裡面永遠是 123，那就讓 `count` 一變就重跑 effect：

```jsx
useEffect(() => {
  setInterval(() => {
    console.log(count);
    setCount(count + 1);
  }, 1000);
}, [count]);
```

![主控台截圖：數值在 127 到 129 之間來回跳動](/images/posts/react-useeffect-dependencies/04.png)

好像又出錯了。`count` 每次更新，effect 就再開一個計時器，跟一開始沒給陣列的狀況差不多。

缺的是 cleanup。effect 回傳的函式，React 會在下一次重跑之前、以及元件移除的時候呼叫它：

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log(count);
    setCount(count + 1);
  }, 1000);

  return () => clearInterval(timer);
}, [count]);
```

![主控台截圖：數值從 129 依序遞增](/images/posts/react-useeffect-dependencies/05.png)

這樣數字就正常了。只要 effect 開了計時器、訂閱或監聽，就要回傳 cleanup 把它關掉。

## 能跑，但是哪裡怪怪的

上面這版每秒都把計時器清掉再開一個新的，講白一點就是拿 `setInterval` 當 `setTimeout` 用。而且計時是跟著 render 重新起算的，如果主執行緒被一段很重的計算卡住，間隔就不會剛好是一秒。當時我做了一個卡住六秒的範例：

<iframe height="300" style="width: 100%;" scrolling="no" title="useEffect 與卡住執行緒的 CodePen 範例" src="https://codepen.io/EasonChang0115/embed/vYbroQG?default-tab=js" frameborder="no" loading="lazy" allowtransparency="true" allowfullscreen="true">
  <a href="https://codepen.io/EasonChang0115/pen/vYbroQG">在 CodePen 看範例</a>
</iframe>

能不能維持空陣列、一個計時器用到底？可以。問題出在 callback 讀了外面的 `count`，那就不要讓它讀。`setCount` 除了傳值，也可以傳函式進去，React 會把當下最新的 state 當參數給你：

```jsx
import { useEffect, useState } from 'react';

function App() {
  const [count, setCount] = useState(123);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return <div>{count}</div>;
}
```

effect 裡沒有用到任何會變的值，空陣列就是誠實的寫法。想看數字的話，把 `console.log(count)` 放在元件本體，不要放進 updater function；StrictMode 下 updater 會被呼叫兩次，console 會讓你以為又壞了。

延伸閱讀：[Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)

## 所以 dependencies 到底是什麼？

我以前的說法是「dependencies 是一種效能最佳化的方式」，這個講法會把人帶歪。它確實決定 effect 要不要重跑，但 React 拿它來做的事是同步：effect 用到的值變了，外面那個東西（計時器、連線、訂閱）就要跟著更新。React 用 [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) 一個一個比對陣列裡的值跟上次有沒有不同。

所以 dependencies 要照著 effect 裡面實際用到的值來寫，而不是照著你希望它執行幾次來寫。props、state、還有元件裡宣告的變數和函式，只要 effect 用到了就要列。裝上 [`eslint-plugin-react-hooks`](https://react.dev/reference/eslint-plugin-react-hooks) 讓 `exhaustive-deps` 幫你抓，看到警告不要直接關掉，通常是 effect 該改寫了（[官方的解法整理](https://react.dev/learn/removing-effect-dependencies)）。

## 幾個我覺得容易踩的坑

### 物件和函式放進陣列

```jsx
function Chat({ roomId }) {
  const options = { roomId };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);
}
```

`options` 每次 render 都是一個新物件，`Object.is` 一比就是不一樣，結果每次 render 都斷線重連。把物件搬進 effect 裡面建立，陣列只放 `roomId` 這種字串或數字就好。`createConnection` 這裡是示意用的。

### 想讀最新的值，但不想因為它重跑

假設計時器每次要加的數字 `step` 是使用者可以改的。照規則 `step` 要放進陣列，結果一改 `step`，計時器就重新計時。React 19.2 之後可以用 [`useEffectEvent`](https://react.dev/reference/react/useEffectEvent)：

```jsx
const tick = useEffectEvent(() => {
  setCount(count + step);
});

useEffect(() => {
  const timer = setInterval(() => tick(), 1000);
  return () => clearInterval(timer);
}, []);
```

`tick` 每次被呼叫都讀得到最新的 `count` 和 `step`，而且不用列在陣列裡。它只能在 effect 裡面呼叫，也不是拿來讓 lint 閉嘴的工具。

如果只是要用舊值算新值，把函式傳給 setState 就好；如果是要讀最新的 props 或 state、又不想讓 effect 重跑，React 19.2 之後可以用 useEffectEvent。

### 在 effect 裡打 API

```jsx
useEffect(() => {
  const controller = new AbortController();

  fetch(`/api/users/${userId}`, { signal: controller.signal })
    .then((res) => res.json())
    .then(setUser)
    .catch((error) => {
      if (error.name !== 'AbortError') setError(error);
    });

  return () => controller.abort();
}, [userId]);
```

少了 cleanup，使用者快速切換 `userId` 時，舊的回應可能比新的晚到，畫面就顯示錯的人。不過快取、loading、重試這些都要自己補，專案大一點會直接用框架的資料載入機制，或 TanStack Query 這類套件（[官方也這樣建議](https://react.dev/learn/synchronizing-with-effects#fetching-data)）。

## 什麼時候根本不需要 useEffect

能從 props 或 state 算出來的值，直接在 render 裡算，不要用 effect 再 `setState` 一次。使用者按按鈕才要做的事，寫在事件處理函式裡。effect 是留給「要跟 React 外面的東西保持同步」的情況。官方有一篇 [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)，很值得看完。

下次遇到 effect 行為怪怪的，先問兩件事：它用到的值有沒有都列出來？它開的東西有沒有收掉？

訂正說明（2026-12-26）：原本寫「dependencies 是效能最佳化的方式」，已改成它的用途是讓 effect 和用到的值保持同步，並補上 StrictMode、物件相依、useEffectEvent 和 API 請求的情況。
