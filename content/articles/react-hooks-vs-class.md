---
title: React - Function(Hooks) 與 Class Component
date: 2021-07-01
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - react
summary: 同一個時鐘用 class component 和 function component 各寫一次，比較狀態、生命週期和清除副作用的寫法，順便看閉包帶來的差異。
keyPoints:
  - "React 官方建議新程式用 function component 搭配 hooks，class component 仍然可以使用。"
  - "useEffect 回傳的清除函式，會在下一次 effect 執行前和元件卸載時被呼叫。"
  - "function component 每次渲染都有自己的 props 和 state，非同步回呼讀到的是那一次的值。"
faq:
  - q: "舊專案的 class component 要全部改寫嗎？"
    a: "不需要，React 沒有移除 class component，改到那一塊時再換就好。"
  - q: "useEffect 的回呼可以寫成 async 函式嗎？"
    a: "不行，async 函式回傳的是 Promise，React 期待的是清除函式或什麼都不回傳。"
legacyPath: /blogs/frontEnd/2021/20210701_1.html
---

之前在新創寫 React，後來工作上比較多用 Vue，不過私底下還是比較喜歡 React 的寫法。趁著看新版特性，先複習一下 function component 和 class component 的差別。

React 16.8 以前，要有狀態和生命週期就得用 class。Hooks 出現後 function 也可以了，各家專案紛紛重構。React 官方建議新程式用 function component 搭配 hooks，class component 仍然可以使用。

## Class component

繼承 `React.Component`，用 `render` 回傳畫面。以時鐘為例：

```jsx
class Clock extends React.Component {
  constructor(props) {
    super(props)
    this.state = { time: new Date() }
  }

  componentDidMount() {
    this.timer = setInterval(() => this.setState({ time: new Date() }), 1000)
  }

  componentWillUnmount() {
    clearInterval(this.timer)
  }

  render() {
    return <p>現在時間 {this.state.time.toLocaleTimeString()}</p>
  }
}
```

掛載時的順序是 `constructor` → `static getDerivedStateFromProps` → `render` → `componentDidMount`。更新和卸載各有對應的方法，完整的圖可以看 [React lifecycle methods diagram](https://projects.wojtekmaj.pl/react-lifecycle-methods-diagram/)。

## Function component 加 hooks

同一個時鐘：

```jsx
function Clock() {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return <p>現在時間 {time.toLocaleTimeString()}</p>
}
```

「開始計時」和「停止計時」寫在一起了。class 的版本要拆在兩個生命週期方法裡，邏輯一多，同一件事散在三個地方很常見。

### useState

宣告一份狀態。傳函式進去（`() => new Date()`），就只有第一次渲染會執行它。

### useEffect

畫面更新之後，拿來和 React 以外的東西同步：訂閱、計時器、打 API、手動操作 DOM。第二個參數是依賴陣列，用 `Object.is` 比較，有變才重跑。

useEffect 回傳的清除函式，會在下一次 effect 執行前和元件卸載時被呼叫。訂閱類的一定要清，不然就是記憶體洩漏。

```jsx
useEffect(() => {
  ChatAPI.subscribe(friendId, handleStatusChange)
  return () => ChatAPI.unsubscribe(friendId, handleStatusChange)
}, [friendId])
```

開發模式的 `<StrictMode>` 會故意多做一次「掛載、清除、再掛載」，用來抓忘記清除的 effect。

`useEffect` 的回呼不能寫成 `async` 函式，因為它回傳的是 Promise，React 期待的是清除函式。要用就在裡面另外宣告：

```jsx
useEffect(() => {
  let ignore = false
  async function load() {
    const data = await fetchUser(userId)
    if (!ignore) setUser(data)
  }
  load()
  return () => {
    ignore = true
  }
}, [userId])
```

`ignore` 是防止 `userId` 快速切換時，舊的回應蓋掉新的。依賴陣列的細節寫在[另一篇]。

## 最容易踩到的差異

function component 每次渲染都有自己的 props 和 state，非同步回呼讀到的是那一次的值。class 讀的是 `this.state`，永遠是最新的。

```jsx
function Counter() {
  const [count, setCount] = useState(0)

  const logLater = () => {
    setTimeout(() => console.log(count), 1000)
  }

  return (
    <>
      <button id="add" onClick={() => setCount((c) => c + 1)}>{count}</button>
      <button id="log" onClick={logLater}>一秒後印出</button>
    </>
  )
}
```

按「一秒後印出」，再趕快加幾下，印出來的還是按下去當時的數字。這就是閉包。想讀最新值用 `useRef`。

## 所以怎麼選

新的程式寫 function component，邏輯可以抽成自訂 hook 重用，這點 class 很難做到。舊專案的 class component 不需要全部改寫，改到那一塊時再換就好。目前只有錯誤邊界（error boundary）還沒有對應的內建 hook，要寫 class 或用現成套件。

---
訂正：舊版建議複雜狀態改用 class component，現在官方建議用 function component。

[另一篇]: /articles/react-useeffect-dependencies
