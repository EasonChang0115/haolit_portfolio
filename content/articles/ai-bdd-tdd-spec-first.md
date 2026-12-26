---
title: 叫 AI 寫程式之前，先用 BDD 和 TDD 講清楚什麼叫做對
date: 2026-12-26
topic: AI
tags:
  - AI agent
  - BDD
  - TDD
summary: 規格寫了，AI 還是會猜。用一個會議室預約的例子，把 Event Storming、Gherkin、TDD 串起來，看一句需求怎麼變成 AI 可以照著做、我們也可以驗收的測試。
keyPoints:
  - "AI 會猜，是因為規格裡有洞，先用具體的例子把洞補起來。"
  - "先看到測試因為對的原因失敗，之後的通過才有意義。"
  - "例子由人決定，翻譯成測試和實作再交給 AI。"
faq:
  - q: "BDD 和 TDD 差在哪裡？"
    a: "BDD 先用大家看得懂的例子，談好系統應該有什麼行為；TDD 是寫程式的節奏，先寫一個會失敗的測試，再讓它通過，最後整理程式。兩個可以一起用。"
  - q: "用 Gherkin 一定要裝 Cucumber 嗎？"
    a: "不用，Given、When、Then 可以只拿來討論規格，再寫成平常用的 Vitest 或 Jest 測試。想要讓規格檔直接執行，才需要 Cucumber 這類工具。"
  - q: "每個功能都要這樣做嗎？"
    a: "不用，規則多、寫錯代價高的功能才值得。改文案、調樣式或是做完就丟的原型，直接做比較快。"
---

上一篇寫到[團隊用 AI 寫程式，怎麼確定它是對的](/articles/team-ai-coding-verification)，裡面有一句「規格要寫到可以驗收」。那要寫到什麼程度才算？

最近在看水球軟體學院的 [AI x BDD 課程](https://world.waterballsa.tw/journeys/ai-bdd)，剛好在談這件事。這篇不照課程講，我用自己的例子串一次。

![從需求到程式的五個步驟：一句需求、找出洞、寫成例子由人決定，變成測試、寫程式由 AI 動手](/images/posts/ai-bdd-tdd-spec-first/01.svg)

## 一句話的需求，有幾個洞？

> 會議室不能重複預約。

很清楚吧？那 10:00 到 11:00 有人了，11:00 可以接著約嗎？預約失敗的時候，原本的預約會不會被動到？

需求裡都沒有寫。同事可能會跑來問你，AI 大部分的時候不會問，它會挑一個看起來合理的答案，然後很有自信地寫完。

要把洞找出來，可以借用 [Event Storming](https://www.eventstorming.com/) 的想法，先不談資料表和 API，只問發生了什麼事：

| 要問的事 | 會議室的答案 |
| --- | --- |
| 發生了什麼？ | 會議室已預約 |
| 誰做了什麼？ | 同事送出預約 |
| 要遵守什麼規則？ | 同一間會議室，時段不能重疊 |
| 系統要記住什麼？ | 會議室、預約人、開始和結束時間 |

填不出來的那一格，就是還沒想清楚的地方。

## 用例子講規則

「時段不能重疊」還是很抽象，換成例子就清楚多了：

![會議室時間軸：小明約了 10:00 到 11:00，小華約 10:30 到 11:30 會重疊所以失敗，約 11:00 到 12:00 可以接著約所以成功](/images/posts/ai-bdd-tdd-spec-first/02.svg)

用 [Gherkin](https://cucumber.io/docs/gherkin/reference/) 寫下來，Given 是原本的狀態，When 是做了什麼，Then 是應該看到的結果：

```gherkin
Feature: 預約會議室

  Rule: 同一間會議室的時段不能重疊

    Example: 時段重疊，預約失敗
      Given 會議室 A 在 10:00 到 11:00 已經被小明預約
      When 小華預約會議室 A 的 10:30 到 11:30
      Then 預約失敗，顯示「這個時段已經有人預約」
      And 會議室 A 只有小明 10:00 到 11:00 的預約

    Example: 前一場結束的時間，可以接著預約
      Given 會議室 A 在 10:00 到 11:00 已經被小明預約
      When 小華預約會議室 A 的 11:00 到 12:00
      Then 預約成功
```

記得寫實際的值，「10:30 到 11:30」不用猜，「一個重疊的時段」就要猜了。API 路徑和欄位也要給 AI，但是放在 OpenAPI 或型別定義就好，不要塞進例子裡。

## 把例子變成測試

接下來輪到 TDD，照 [Kent Beck 整理的流程](https://tidyfirst.substack.com/p/canon-tdd)，一次挑一個例子來做：

![TDD 循環：紅燈寫一個失敗的測試，綠燈用最少的程式通過，重構整理程式但行為不變，再換下一個例子](/images/posts/ai-bdd-tdd-spec-first/03.svg)

第一個例子寫成 Vitest：

```typescript
import { beforeEach, expect, test } from 'vitest'
import { createBookings } from './booking'

let bookings: ReturnType<typeof createBookings>

// Given 會議室 A 在 10:00 到 11:00 已經被小明預約
beforeEach(() => {
  bookings = createBookings()
  bookings.book({ room: 'A', by: '小明', start: '10:00', end: '11:00' })
})

test('時段重疊，預約失敗，原本的預約不變', () => {
  expect(() =>
    bookings.book({ room: 'A', by: '小華', start: '10:30', end: '11:30' }),
  ).toThrow('這個時段已經有人預約')

  expect(bookings.list('A')).toEqual([
    { room: 'A', by: '小明', start: '10:00', end: '11:00' },
  ])
})
```

還沒有實作，所以要先看到紅燈。一個從來沒有失敗過的測試，你不知道它到底有沒有在檢查東西。

## 猜猜看，這樣寫對嗎？

假設 AI 交出這一版：

```typescript
type Booking = { room: string; by: string; start: string; end: string }

export function createBookings() {
  const bookings: Booking[] = []

  return {
    list: (room: string) => bookings.filter((b) => b.room === room),
    book(next: Booking) {
      const overlaps = bookings.some(
        (b) =>
          b.room === next.room &&
          next.start <= b.end &&
          b.start <= next.end,
      )
      if (overlaps) throw new Error('這個時段已經有人預約')
      bookings.push(next)
    },
  }
}
```

跑一下測試，綠燈。review 的時候大概就過了。但是我們還有第二個例子：

```typescript
test('前一場結束的時間，可以接著預約', () => {
  bookings.book({ room: 'A', by: '小華', start: '11:00', end: '12:00' })

  expect(bookings.list('A')).toHaveLength(2)
})
```

紅燈。問題出在 `<=`，11:00 結束和 11:00 開始也被當成重疊了，兩個都改成 `<` 就會通過。

一個等號而已，用眼睛看真的很容易漏掉。

（這裡為了好懂，時間直接用字串比大小。真的要上線，還要處理日期、時區，還有兩個人同時按下預約。）

## 跟 AI 一起做的時候

不要整套一次丟給它，每一步只交代一件事，也講清楚**不可以**做什麼：

| 步驟 | 請 AI 做 | 不可以做 |
| --- | --- | --- |
| 找洞 | 列出需求沒講清楚的問題 | 自己決定答案 |
| 寫例子 | 整理成 Given / When / Then | 加上沒談過的規則 |
| 紅燈 | 把一個例子寫成測試 | 寫功能的實作 |
| 綠燈 | 用最少的程式讓測試通過 | 修改測試 |
| 重構 | 整理命名和重複的程式 | 改變行為 |

最值得花時間的是前兩步。例子寫錯了，AI 會很認真地幫你把錯的東西做到全部綠燈。

當然，改文案、調間距不用搞到這麼大。我會用在規則多、寫錯很麻煩的地方，像是金額、權限、時間計算。

下次叫 AI 寫功能之前，先試著寫兩個例子：一個成功、一個失敗。寫不出來就先不要急，因為它也只能用猜的。
