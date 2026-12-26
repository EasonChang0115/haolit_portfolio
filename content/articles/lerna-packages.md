---
title: Lerna 套件管理工具
date: 2021-01-06
updated: 2026-12-26
topic: 前端
tags:
  - lerna
  - javascript
summary: 多個套件放在同一個 repo 裡管理。以前靠 lerna bootstrap、add 安裝和連結，現在這些交給 npm workspaces，Lerna 負責版本、發佈和跑指令。
keyPoints:
  - "Lerna 9 移除了 bootstrap、add 和 link，安裝和連結套件改用套件管理器的 workspaces。"
  - "npm workspaces 會把 repo 裡的套件互相連結起來，改了程式不用 npm link。"
  - "Lerna 現在主要負責版本號、發佈到 npm，以及依相依順序跑各套件的指令。"
faq:
  - q: "用 workspaces 之後還需要 Lerna 嗎？"
    a: "只是要互相引用、跑指令的話不需要，要管理版本號和發佈多個套件時它才幫得上忙。"
  - q: "fixed 和 independent 模式差在哪？"
    a: "fixed 模式所有套件共用一個版本號，independent 模式每個套件各自升版。"
legacyPath: /blogs/frontEnd/2021/20210106_1.html
---

專案越長越大、多人維護越來越痛的時候，就會想把功能切成一個一個 package，各自測試。一個 package 開一個 repo 的話，又有新問題：版本更新要一直 `npm link`、issue 散在各個 repo、每個 repo 各裝一份差不多的工具。

## Monorepo 和 Multirepo

mono、multi 指的是一個 repo 管幾個 package。

| | Monorepo | Multirepo |
| --- | --- | --- |
| 做法 | 一個 repo 放多個 package | 一個 repo 一個 package |
| 好處 | 互相引用、測試、追 issue 方便，工具統一 | 各套件自由選工具 |
| 代價 | repo 變大，工具要有紀律 | 跨套件修改和測試很麻煩 |

## 當時和現在

2021 年寫的是 Lerna 3：`lerna bootstrap` 裝套件、`lerna add` 加相依。套件管理器後來自己支援 workspaces，Lerna 9 移除了 `bootstrap`、`add` 和 `link`，安裝和連結套件改用套件管理器的 workspaces。現在執行 `lerna bootstrap` 只會得到錯誤訊息。下面用 npm workspaces 加 Lerna 10。

## 目錄結構

```text
my-repo/
├─ packages/
│  ├─ utils/package.json   # @demo/utils
│  └─ app/package.json     # @demo/app，相依 @demo/utils
├─ lerna.json
└─ package.json
```

根目錄的 `package.json`：

```json
{
  "name": "root",
  "private": true,
  "type": "module",
  "workspaces": ["packages/*"]
}
```

`private: true` 表示根目錄本身不發佈。

```bash
npm install
npm install --save-dev lerna
npx lerna init
```

## 相依套件

npm workspaces 會把 repo 裡的套件互相連結起來，改了程式不用 `npm link`。`packages/app/package.json` 裡照常寫 `"@demo/utils": "^1.0.0"`，`npm install` 就會連到本機那份。

幫某個套件裝東西、移除、在全部套件跑指令：

```bash
npm install dayjs -w @demo/utils
npm uninstall dayjs -w @demo/utils
npm run build --workspaces --if-present
```

共用的套件會盡量提升到根目錄的 `node_modules`，以前的 `--hoist` 不用自己下了。

## Lerna 做什麼

Lerna 現在主要負責版本號、發佈到 npm，以及依相依順序跑各套件的指令。

```bash
npx lerna list                 # 列出套件
npx lerna run build            # 先建被相依的套件，再建相依它的
npx lerna changed              # 上次發佈後哪些有變
npx lerna version              # 升版、打 git tag
npx lerna publish              # 發佈到 npm
```

`private: true` 的套件不會被發佈。

## 版本模式

- **fixed**（預設）：所有套件共用 `lerna.json` 裡的 `version`，一起升。
- **independent**：`npx lerna init --independent`，各升各的。

注意 `lerna init` 產生的 `lerna.json` 版本是 `0.0.0`。如果你的套件已經是 `1.0.0`，記得先把它改成一致，不然第一次 `lerna version` 會把版本號往回跳。

Lerna 不負責建置和測試本身，它管的是「這一堆套件要怎麼一起升版、發佈」。提交訊息的規範寫在[下一篇]。

---
訂正：舊版的指令在新版 Lerna 已移除，發佈指令也拼成了 public。

[下一篇]: /articles/lerna-commit-convention
