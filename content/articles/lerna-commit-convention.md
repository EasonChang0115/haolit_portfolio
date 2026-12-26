---
title: Lerna 的 commit 提交規範
date: 2021-01-08
updated: 2026-12-26
topic: 前端
tags:
  - lerna
  - javascript
summary: 用 commitlint 和 husky 擋掉不合格式的提交訊息，用 Commitizen 問答式寫訊息，再讓 Lerna 從提交紀錄自動決定版本號和 CHANGELOG。
keyPoints:
  - "Conventional Commits 的格式是 type(scope): 說明，工具可以從中判斷要升哪一位版本號。"
  - "commitlint 搭配 husky 的 commit-msg hook，可以讓不合格式的提交直接失敗。"
  - "lerna version --conventional-commits 會依提交紀錄決定版本號並產生 CHANGELOG。"
faq:
  - q: "只裝 Commitizen 夠嗎？"
    a: "不夠，大家仍然可以用 git commit -m 繞過，要靠 commitlint 檢查。"
  - q: "husky 的 hook 擋得住所有人嗎？"
    a: "擋不住，git commit --no-verify 可以跳過，重要的檢查要在 CI 再做一次。"
legacyPath: /blogs/frontEnd/2021/20210108_1.html
---

協作的人一多，提交訊息沒有規範，版本號就跟著亂，不知道哪個環境該上哪一版。規範是人定的，剛開始大家不太習慣，但為了之後好維護，值得。

當時公司團隊重組、要大量重構，遠端工作也多起來，我想導入一些工具讓開發順一點。這篇接著 [Lerna 套件管理工具] 寫。

## 格式

[Conventional Commits](https://www.conventionalcommits.org/) 的格式是 `type(scope): 說明`，工具可以從中判斷要升哪一位版本號。

| type | 用在 |
| --- | --- |
| `feat` | 新功能（升次版號） |
| `fix` | 修 bug（升修訂號） |
| `docs` | 文件 |
| `style` | 排版，不影響行為 |
| `refactor` | 重構，不是新功能也不是修 bug |
| `perf` | 效能改善 |
| `test` | 測試 |
| `chore` | 建置、工具、雜項 |

不相容的變更在 type 後面加 `!`，或在內文寫 `BREAKING CHANGE:`，會升主版號。monorepo 裡 `scope` 通常寫套件名。

## 檢查提交訊息

在 repo 根目錄：

```bash
npm install -D @commitlint/cli @commitlint/config-conventional husky
npx husky init
echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
rm .husky/pre-commit   # init 附的範例，用不到就刪
```

```javascript
// commitlint.config.js（package.json 有 "type": "module"）
export default { extends: ['@commitlint/config-conventional'] }
```

commitlint 搭配 husky 的 `commit-msg` hook，可以讓不合格式的提交直接失敗。隨便寫一句：

```text
$ git commit -m 'update stuff'
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]
husky - commit-msg script failed (code 1)
```

改成 `git commit -m 'feat(utils): add commitlint'` 就過了。

以前在 `package.json` 寫 `husky.hooks`、用 `HUSKY_GIT_PARAMS` 的設定，新版 husky 已經不讀了，改成 `.husky/` 底下的檔案。

## 用問答方式寫訊息

不想背格式可以裝 [Commitizen](https://github.com/commitizen/cz-cli)：

```bash
npm install -D commitizen cz-conventional-changelog
npm pkg set config.commitizen.path=cz-conventional-changelog
npx cz
```

它會一題一題問 type、scope、說明，組出訊息。大家仍然可以用 `git commit -m` 繞過它，所以檢查還是靠 commitlint。

## 讓 Lerna 讀這些訊息

```bash
npx lerna version --conventional-commits
```

`lerna version --conventional-commits` 會依提交紀錄決定版本號並產生 CHANGELOG。有 `feat` 就升次版號，只有 `fix` 就升修訂號，每個套件的 `CHANGELOG.md` 自動列好。這才是花力氣寫規範最划算的地方。

`git commit --no-verify` 可以跳過 hook，重要的檢查要在 CI 再跑一次。

---
訂正：舊版把 Commitizen 說成微軟在 Angular 用的工具，husky 設定也是舊版寫法。

[Lerna 套件管理工具]: /articles/lerna-packages
