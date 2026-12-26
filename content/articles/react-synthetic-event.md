---
title: React - syntheticEvent 合成事件
date: 2021-08-26
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - react
summary: onClick 拿到的不是原生事件。這篇看 React 怎麼在根容器代理事件、和原生 addEventListener 混用時的執行順序，以及 v17 之後改了什麼。
keyPoints:
  - "React 事件處理函式拿到的是包裝過的 SyntheticEvent，原生事件放在 e.nativeEvent。"
  - "React 17 之後，事件監聽掛在 root 容器上，不再掛在 document。"
  - "在原生監聽器裡呼叫 stopPropagation，可能讓 React 的 onClick 完全收不到事件。"
faq:
  - q: "非同步回呼裡還讀得到事件物件嗎？"
    a: "React 17 之後讀得到，事件池已經移除，不再需要呼叫 e.persist。"
  - q: "onChange 和原生的 change 事件一樣嗎？"
    a: "不一樣，React 的 onChange 在每次輸入時就觸發，行為比較接近原生的 input 事件。"
legacyPath: /blogs/frontEnd/2021/20210826_1.html
---

剛開始學 React，被元件化的強大吸引，和同事不斷討論怎麼拆得更細。翻官方文件時赫然看到合成事件：React 把事件做了統一管理。看了原始碼和別人的分享，才知道它對事件的處理已經演化到這個地步。

## 合成事件是什麼

```jsx
function Button() {
  return (
    <button
      onClick={(e) => {
        console.log(e.constructor !== MouseEvent, e.nativeEvent instanceof MouseEvent)
      }}
    >
      按我
    </button>
  )
}
```

兩個都是 `true`。React 事件處理函式拿到的是包裝過的 SyntheticEvent，原生事件放在 `e.nativeEvent`。它的介面和原生事件一樣，`preventDefault()`、`stopPropagation()` 照用。

React 做這層主要是為了：

- 抹平瀏覽器差異。
- 事件代理：不用在每個元素上掛監聽器，也不用自己記得移除。
- 安排更新的優先順序。點擊、鍵盤這類離散事件最急，移動、捲動這類連續事件其次。
- 調整部分事件的行為，例如 `onChange`。

## 監聽器掛在哪裡

React 17 之後，事件監聽掛在 root 容器上，不再掛在 `document`。`createRoot(container)` 的當下，React 就把支援的事件在 `container` 上註冊好。好處是同一頁放多個 React 版本或混用其他框架時，比較不會互相干擾。

事件冒泡到容器時，React 找到是哪個元素觸發的，沿著元件樹收集路上的 `onClick`、`onClickCapture`，再依捕獲、冒泡的順序呼叫。

## 和原生監聽器混用

```jsx
function Demo() {
  const ref = useRef(null)

  useEffect(() => {
    const button = ref.current
    const onNative = () => console.log('2 原生：button')
    button.addEventListener('click', onNative)
    return () => button.removeEventListener('click', onNative)
  }, [])

  return (
    <div onClickCapture={() => console.log('1 React：capture')} onClick={() => console.log('4 React：div')}>
      <button ref={ref} onClick={() => console.log('3 React：button')}>按我</button>
    </div>
  )
}
```

點下去照編號印。原生監聽器掛在按鈕本身，事件要再往上冒泡到容器，React 的冒泡處理函式才會跑。

所以在原生監聽器裡呼叫 `stopPropagation`，可能讓 React 的 `onClick` 完全收不到事件。把上面的 `onNative` 改成 `e.stopPropagation()`，3 和 4 就不見了。第三方套件和 React 事件打架時，先查這個。

## 版本差異

React 16 以前有事件池（event pooling）：事件物件用完會清空回收，在 `setTimeout` 裡讀 `e.target` 會拿到 `null`，要先 `e.persist()`。React 17 移除了事件池。React Native 是另一套。

另外幾個和原生不一樣的地方：`onChange` 在每次輸入時就觸發，比較接近原生的 `input`；`onFocus` / `onBlur` 會冒泡；`onScroll` 在 17 之後不冒泡了，跟原生一致。

想看實作的話，入口是 [DOMPluginEventSystem](https://github.com/facebook/react/blob/main/packages/react-dom-bindings/src/events/DOMPluginEventSystem.js)。只看了一遍也只碰到冰山一角，React 團隊真的很厲害。

---
訂正：舊版把事件優先順序講反了（離散事件最高），合成事件也不負責垃圾回收。
