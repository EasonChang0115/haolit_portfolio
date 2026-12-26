---
title: 團隊用 AI 寫程式，怎麼確定它是對的？
date: 2026-12-26
topic: AI
tags:
  - AI agent
  - 團隊協作
summary: Claude 有額度、地端模型比較慢，團隊又要平行開發。整理我怎麼讓 Claude 分析和規劃、地端模型寫程式，再用規格、自動檢查和人工確認把關，附一支可以直接用的檢查腳本。
keyPoints:
  - "寫程式的模型可以換，驗證的標準不能跟著換。"
  - "AI 說「完成了」不算數，要拿得出跑過的結果。"
  - "測試可以請 AI 寫，但什麼叫做對，要由人先決定。"
faq:
  - q: "地端模型寫的程式比較不可靠，還能用嗎？"
    a: "可以，前提是任務切得夠小、規格寫得夠清楚，而且每次都要通過同一套檢查。"
  - q: "測試全部通過，是不是就不用人看了？"
    a: "不是，測試如果也是 AI 寫的，它可能只是把錯的行為再確認一次。"
  - q: "地端模型一直改不好怎麼辦？"
    a: "我的規則是同一個任務失敗兩次就停，交回給 Claude 重新看規格和錯誤訊息，不讓它一直重試。"
---

最近工作上一直在想一個問題：程式越來越多是 AI 寫的，那到底要怎麼確定它是對的？

我們的環境有點特別。Claude 企業版有額度限制，不可能什麼都丟給它，所以要搭配地端模型一起開發。我寫了一套 skills，指定分析、規劃用 Claude，真正寫程式才交給地端模型。聽起來很美好，跑起來就會遇到兩件事：地端很慢，還有很多地方要停下來等人確認。

那全部用 Claude 不就好了？

老實說，如果是一個人開發，這樣講沒有錯。自己下指令、自己看結果，專案長什麼樣子都在自己腦袋裡，用最強的模型當然最快。但是團隊不一樣，額度是大家一起用的，每個人手上的功能會互相影響，而且我寫的東西，別人要看得懂、接得下去。一個人很快，跟一個團隊很快，是兩個不同的問題。

所以我後來不太糾結哪個模型比較強了。寫程式的模型可以換，驗證的標準不能跟著換。

## 先看看大神們怎麼做

索性先去翻別人的做法，發現大家講的東西蠻接近的。

**Simon Willison** 講得最直接：你的工作是[交付已經證明可以運作的程式](https://simonwillison.net/2025/Dec/18/code-proven-to-work/)。手動測試和自動測試都要做，而且把實作還原之後，測試應該要失敗。他也說，[不要把自己沒看過的程式丟給同事 review](https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns/)，那只是把真正的工作轉給別人。這句真的要貼在螢幕旁邊。

**Birgitta Böckeler**（Thoughtworks）把控制 agent 的方法[分成兩種](https://martinfowler.com/articles/harness-engineering.html)：動手前的引導，像規格、skills、開發規範；動手後的感測，像型別檢查、linter、測試、AI review。只有引導，你不知道規則有沒有用；只有感測，它會一直犯同樣的錯。

**Aider** 在 2024 年就試過把[想解法和改程式拆給兩個模型](https://aider.chat/2024/09/26/architect.html)，很多模型的分數都比自己單獨做還要高。模型現在早就換過好幾輪，數字看看就好，但是這個分工的想法跟我們的狀況很像。

**DORA** 的研究則提醒，導入 AI 常常會讓交付變得比較不穩定，而[小批次](https://dora.dev/capabilities/working-in-small-batches/)是很重要的對策。AI 一次可以生一千行，但是沒有人可以好好看完一千行。

## 我怎麼分工

| 階段 | 誰做 | 產出 |
| --- | --- | --- |
| 分析需求、找影響範圍 | Claude | 規格草稿、不確定的問題 |
| 確認規格 | 人 | 定下來的驗收條件 |
| 拆任務 | Claude | 可以各自完成的小任務 |
| 寫程式 | 地端模型 | 程式和測試 |
| 自動檢查 | 腳本和 CI | 通過或失敗 |
| 對照規格 review | Claude（全新的對話） | 漏掉的條件、有風險的地方 |
| 最後確認 | 人 | 合併或退回 |

額度花在一頭一尾：前面想清楚，後面抓漏。中間量最大的寫程式給地端。

review 要開全新的對話，是因為同一個對話裡已經有它自己的理由，很容易覺得自己寫得很對（人也是啦）。Claude Code 的[官方建議](https://code.claude.com/docs/en/best-practices)也有提到，讓沒看過實作過程的 subagent 拿規格去比對。

## 規格要寫到可以驗收

地端模型最怕的就是「幫我把搜尋做好」這種話。什麼叫好？它只好自己猜。猜錯了，你還要花時間看它猜了什麼。

我的規格走類似 [OpenSpec](https://github.com/Fission-AI/OpenSpec) 的方式，先把行為寫成情境：

```markdown
### 需求：搜尋沒有結果

#### 情境：關鍵字找不到資料
- WHEN 使用者搜尋，而且結果是 0 筆
- THEN 顯示「找不到相關資料」，保留使用者輸入的關鍵字

#### 情境：API 失敗
- WHEN 搜尋 API 回傳錯誤或逾時
- THEN 顯示錯誤訊息和重試按鈕，不可以顯示成「找不到相關資料」

不在這次範圍：搜尋排序、API 格式
```

第二個情境就是很容易漏掉的地方。沒有寫的話，AI 很可能把錯誤也當成空陣列處理，畫面不會壞，測試也會過，但是使用者會以為真的沒有資料。

測試可以請 AI 寫，但什麼叫做對，要由人先決定。如果規格、程式、測試都是同一個模型自己想的，那測試通過只代表它跟自己的想法一致而已。

「不在這次範圍」也很重要。AI 很熱心，常常會順便幫你重構隔壁的檔案。

## 完成要有證據

AI 說「完成了」不算數，要拿得出跑過的結果。所以每個任務都有一份 JSON，寫清楚可以改哪些檔案、要通過哪些檢查：

```json
{
  "files": ["src/search/", "tests/search.test.ts"],
  "checks": [
    "npx tsc --noEmit",
    "npx eslint src/search",
    "npx vitest run tests/search.test.ts"
  ]
}
```

再用一支小腳本檢查，存成 `check-task.mjs`：

```javascript
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const [taskFile, base = 'main'] = process.argv.slice(2)
const task = JSON.parse(readFileSync(taskFile, 'utf8'))
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })

// 和分支起點比，還沒 commit 的、新增的檔案都算
const start = git('merge-base', base, 'HEAD').trim()
const changed = [
  ...git('diff', '--name-only', '--no-renames', '-z', start).split('\0'),
  ...git('ls-files', '--others', '--exclude-standard', '-z').split('\0'),
].filter(Boolean)

const inScope = (file) =>
  task.files.some((path) => (path.endsWith('/') ? file.startsWith(path) : file === path))
const outside = changed.filter((file) => !inScope(file))

if (changed.length === 0 || outside.length > 0) {
  console.error(changed.length ? `改到範圍外：${outside.join(', ')}` : '沒有任何改動')
  process.exit(1)
}

for (const command of task.checks) {
  const { status } = spawnSync(command, { shell: true, stdio: 'inherit' })
  console.log(status === 0 ? '通過' : '失敗', command)
  if (status !== 0) process.exit(1)
}
```

在 repo 根目錄執行，不管是 Claude、地端模型還是人寫的，都跑同一個指令：

```bash
node check-task.mjs tasks/search-empty.json
```

任務檔要先 commit 到 `main` 再開分支。這樣 agent 如果偷改任務檔，把檢查拿掉，它自己就會變成「改到範圍外」。不是不相信它，是它有時候真的太想把任務完成了。

這支腳本只能擋明顯的問題。它會執行任務檔裡的指令，所以只能跑自己團隊寫的任務檔；最後合併前，CI 還是要再跑一次完整的測試。

## 地端很慢怎麼辦

慢這件事，換個角度看會好一點：不要坐在那邊等它。

- **任務切小**：一個任務只做一件事，給它需要的檔案就好，不要整個 repo 都塞進去。
- **便宜的檢查先跑**：型別和 lint 幾秒就知道結果，先擋掉，不要等到最後才發現少一個 import。
- **失敗兩次就停**：同一個任務失敗兩次，就連同規格和錯誤訊息交回給 Claude 看。通常是規格沒講清楚，或是任務切太大，再重試十次也一樣。
- **排隊跑**：規格先確認好幾份，讓地端一個一個做，人去做別的事。

還有一種是一開始就不該給地端的：跨很多模組的修改、權限、資料遷移。這種直接用 Claude 或人來做，不要為了省額度，最後花更多時間收拾。

## 人要在哪裡確認

如果每一步都要人按確認，那 agent 只是一個比較慢的自己。全部不看，又跟賭博差不多。

所以我只留兩個固定的點：

1. **寫程式之前，看規格。** 這時候改一句話就好，寫完才發現方向錯就要全部重來。
2. **合併之前，看證據和風險。** 檢查結果、畫面截圖、Claude review 出來的問題，還有自己實際操作一次。

其他時間只有碰到登入權限、資料庫結構、對外 API、刪除資料這幾種才停下來問人。改個文案也要簽核，大家很快就會開始閉著眼睛按同意，那比沒有確認還要危險。

## 平行開發，先把介面講好

團隊要快，靠的是好幾個任務可以同時進行。但是同時開五個 agent，最後五個人一起解衝突，那有比較快嗎？

我的順序是這樣：

1. 先一起定好 API 格式、型別這些共用的東西，合併進 `main`。
2. 依照檔案和模組拆任務，兩個任務會改到同一個檔案，就排前後，不要同時做。
3. 每個 agent 用自己的 [git worktree](https://code.claude.com/docs/en/worktrees)，不會踩到別人的檔案。
4. 每個任務一個小 PR，附上規格連結和檢查結果，誰開的誰先看過。
5. 一個一個合併，每次合併後都重新跑完整測試。

第五點不要省。兩個 PR 各自都是綠燈，合在一起壞掉，這種事沒有 AI 的時候就很常見了。

規格、skills、任務檔也都放進 git。這樣同事接手的時候，看得到當初為什麼這樣做，不用去翻誰的聊天紀錄。大家遇到同樣的錯誤，就回去改 skill 或加一條檢查，下次換誰來做都不會再踩一次。

## 還是有驗不到的地方

這套流程不是裝上去就沒事了。型別、測試、範圍可以自動檢查，但是「這個功能是不是使用者要的」還是檢查不出來。Birgitta Böckeler 也說，AI 產生的測試目前還不夠讓人放心，人沒有先講清楚要什麼，後面再多檢查也沒有用。

所以要看它有沒有幫上忙，我會看的不是 AI 寫了幾行，而是：一次就通過檢查的任務有多少、被退回重做幾次、人花多少時間 review、合併之後又修了幾次。如果程式變多，review 時間和修 bug 的時間也一起變多，那只是把工作從寫程式搬到後面而已。

最強的模型當然好用，有額度我也想一直用。只是團隊開發要的是，不管今天是誰、用哪個模型，交出來的東西大家都敢合併。
