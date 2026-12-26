---
title: React useCallback, useMemo, React.memo 的使用時機
date: 2023-09-22
updated: 2026-12-26
topic: 前端
tags:
  - react
  - performance
summary: 每個函式都包 useCallback 有比較快嗎？用例子看父元件重新渲染時到底誰會跟著跑、memo 要怎麼搭配才有用，以及 React Compiler 之後還需不需要手寫。
keyPoints:
  - "父元件重新渲染時，子元件預設會跟著重新渲染，不管它的 props 有沒有變。"
  - "useCallback 要搭配 React.memo 的子元件，或是被放進依賴陣列，才看得到效果。"
  - "啟用 React Compiler 的專案，大部分的記憶化會由編譯器自動處理。"
faq:
  - q: "每個函式都包 useCallback 比較好嗎？"
    a: "不建議，比較依賴和保存結果都有成本，沒有人受益時只是讓程式更難讀。"
  - q: "怎麼知道哪裡需要最佳化？"
    a: "用 React DevTools 的 Profiler 錄一次實際操作，看哪個元件渲染花時間，再決定要不要加。"
legacyPath: /blogs/frontEnd/2023/20230922_1.html
---

最近專案上大量開發 React，同事不斷地在專案裡加 `useCallback`、`useMemo`，搞得我都懷疑起自己的理解了。索性翻出筆記、打開編輯器驗證想法，才有這篇。

這三個都是拿來避免多餘的工作。但每個函式、每個計算都包一層，真的就比較快嗎？它們也要佔記憶體、也要比較依賴。如果依賴一直變，那包了等於白包。

## 什麼時候會重新渲染

1. 自己的 state 改變。
2. 用到的 context 改變。
3. 父元件重新渲染。

第三點最常被誤會。父元件重新渲染時，子元件預設會跟著重新渲染，不管它的 props 有沒有變。

各位猜猜下面的程式，`state` 變動時 `SubComponent` 會不會重新渲染？

```jsx
function SubComponent() {
  console.log('SubComponent render')
  return <p>child</p>
}

function ParentComponent() {
  const [state, setState] = useState(1)
  const onClick = useCallback(() => console.log('click'), [])

  return (
    <>
      <button onClick={() => setState(state + 1)}>{state}</button>
      <SubComponent onClick={onClick} />
    </>
  )
}
```

答案是會的唷！`useCallback` 只保證 `onClick` 是同一個函式，沒有人去比較它。這裡的 `useCallback` 完全沒作用。

## React.memo

要擋住得把子元件也包起來：

```jsx
const SubComponentMemo = memo(SubComponent)
```

`ParentComponent` 改用 `SubComponentMemo` 之後，props 都沒變，它就不重新渲染了。只要再多傳一個每次都是新的東西，例如 `style={{ color: 'red' }}`，又破功。

子元件要 `memo`，傳給它的每個物件、陣列、函式也要固定住，缺一個都不行。`memo` 的 props 和 hooks 的依賴都是用 `Object.is` 逐一比較，不看內容。

所以 useCallback 要搭配 React.memo 的子元件，或是被放進依賴陣列，才看得到效果。

## useMemo

快取計算結果：

```jsx
function SumComponent({ numbers }) {
  const [count, setCount] = useState(0)
  const sum = useMemo(() => {
    console.log('計算總和')
    return numbers.reduce((total, n) => total + n, 0)
  }, [numbers])

  return <button onClick={() => setCount(count + 1)}>{sum} / {count}</button>
}
```

按按鈕只改 `count`，「計算總和」不會再印。

另一個用途是固定參照，讓 effect 不要白跑：

```jsx
const sortedData = useMemo(() => [...data].sort((a, b) => a - b), [data])

useEffect(() => {
  console.log('排序結果變了', sortedData)
}, [sortedData])
```

依賴要寫計算裡面用到的值（`data`），不是算出來的結果。

不過很多時候有更簡單的做法：把物件直接建在 effect 裡面、把函式搬到元件外面、把 state 往下放到真正用它的元件，就根本不需要記憶化。

## React Compiler

React Compiler 在 2025 年 10 月出了 1.0。它在建置時分析元件，自動幫值和 JSX 做記憶化。啟用 React Compiler 的專案，大部分的記憶化會由編譯器自動處理，上面那些手寫的 `useMemo`、`useCallback` 多半可以省掉。需要精準控制（例如某個值當 effect 依賴）時，手寫的仍然有效。安裝方式看[官方文件](https://react.dev/learn/react-compiler)。

## 什麼時候值得手寫

- 渲染大量元件或資料，Profiler 顯示真的慢。
- 計算本身很貴，例如對很大的清單排序、過濾。
- 更新很頻繁，像拖拉、動畫。
- 值要當 effect 的依賴，或傳給要求穩定參照的第三方套件。

其他情況不用。大多數時候重新渲染的影響非常小，宣告一個新函式也很便宜。全面加上去的代價是：之後每個新 prop 都得記得固定住，程式也變難讀。局部使用比全面使用好。

怎麼知道哪裡需要？用 React DevTools 的 Profiler 錄一次實際操作，看哪個元件渲染花時間，再決定要不要加。

---
訂正：舊版說 useMemo 的依賴不能寫 data，說反了；排序範例有語法錯誤。
