---
title: Bootstrap 5 如何客製化自己的樣式
date: 2021-05-31
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - 六角學院
  - css
  - bootstrap5
summary: 用 Sass 覆蓋 Bootstrap 5.3 的變數、只引入需要的部分，再用 utility API 新增和修改通用類別。引入順序是最容易踩雷的地方。
keyPoints:
  - "要覆蓋 Bootstrap 的變數，必須寫在 functions 之後、variables 之前。"
  - "utility API 讓你用一個 Sass map 定義通用類別，可以指定前綴、響應式和 hover 狀態。"
  - "Bootstrap 5.3 仍然使用 @import，要用 Dart Sass 1.x 編譯，而且會看到棄用警告。"
faq:
  - q: "可以直接改 node_modules 裡的 _variables.scss 嗎？"
    a: "不要，重裝套件就不見了，在自己的檔案裡覆蓋即可。"
  - q: "新增 utility 會不會蓋掉原本的？"
    a: "用 map.merge 併進 $utilities 就不會，同名的 key 才會被取代。"
legacyPath: /blogs/other/2021/20210530_1.html
---

行動裝置興起時 CSS 出現翻天覆地的變化，Bootstrap 的出現無疑是一盞明燈。後來主打高度客製化的 Tailwind 出來，也促使 Bootstrap 5 對通用類別（utility）做了全面改革。

## 原始碼怎麼組的

[`scss/`](https://github.com/twbs/bootstrap/tree/v5.3.8/scss) 裡有幾個可以單獨引入的入口：

| 檔案 | 內容 |
| --- | --- |
| `bootstrap.scss` | 全部，方便但很大一包 |
| `bootstrap-grid.scss` | 只要格線系統 |
| `bootstrap-reboot.scss` | 只要樣式重置 |
| `bootstrap-utilities.scss` | 只要通用類別，這是 5 版的重點 |

## 只引入需要的部分

先安裝：

```bash
npm install bootstrap
npm install -D sass@1
```

`sass` 要指定 1.x。寫這次更新時最新版是 2.x，拿它編 Bootstrap 5.3 會直接出錯（`red()` 這類舊的全域函式不能用了）。

建一個 `scss/customize.scss` 當入口。前面幾支是必要的，順序很重要：

```scss
@import "bootstrap/scss/functions";

// 1. 在這裡覆蓋變數
$primary: #c0392b;
$border-radius: 0.5rem;

@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/root";

// 2. 依需求引入
@import "bootstrap/scss/reboot";
@import "bootstrap/scss/containers";
@import "bootstrap/scss/grid";
@import "bootstrap/scss/buttons";
```

```bash
npx sass --load-path=node_modules scss/customize.scss public/customize.css
```

`functions` 一定最前面，因為 `variables` 裡用到它的函式。`root` 建議引入，CSS 變數定義在那。

## !default 是什麼

Sass 的 `!default` 表示「還沒有值才用我這個」：

```scss
$var: #888;
$var: #777 !default; // $var 已經有值，維持 #888
```

Bootstrap 的變數幾乎都是 `!default`，所以你在前面先指定，它就不會蓋掉。那能不能寫在後面？不行，`variables` 會一路把 `$primary` 算進 `$theme-colors` 等其他變數，事後才改已經來不及。所以要覆蓋 Bootstrap 的變數，必須寫在 `functions` 之後、`variables` 之前。

## Utility API

utility API 讓你用一個 Sass map 定義通用類別，可以指定前綴、響應式和 hover 狀態：

| 選項 | 必要 | 作用 |
| --- | --- | --- |
| `property` | 是 | CSS 屬性，可以是清單 |
| `values` | 是 | 值的清單或 map，map 的 key 會成為 class 後綴 |
| `class` | 否 | class 前綴，沒給就用屬性名稱 |
| `state` | 否 | 產生 `:hover`、`:focus` 版本 |
| `responsive` | 否 | 產生各斷點版本，例如 `.o-md-contain` |
| `print` | 否 | 產生列印版本 |
| `rfs` / `rtl` | 否 | 流體字級、RTL 相關 |

新增或修改：

```scss
@use "sass:map";
@import "bootstrap/scss/functions";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/utilities";

$utilities: map.merge(
  $utilities,
  (
    "object-fit": (
      property: object-fit,
      class: o,
      responsive: true,
      values: contain cover,
    ),
    "cursor": (
      property: cursor,
      state: hover,
      values: grab,
    ),
  )
);

@import "bootstrap/scss/utilities/api";
```

編出來會有 `.o-contain`、`.o-md-cover`、`.cursor-grab`、`.cursor-grab-hover:hover` 這些。

自訂內容要放在 `utilities` 之後、`utilities/api` 之前：前者給你原本的 `$utilities` 可以併，後者才是真正產生 CSS 的地方。也可以在引入 `utilities` 之前就先宣告 `$utilities`，Bootstrap 會把你的併到它的後面；這種寫法不要自己引用還不存在的 `$utilities`。

## 棄用警告

Bootstrap 5.3 仍然使用 `@import`，用新版 Sass 編譯會看到棄用警告。編譯結果是正常的，嫌吵可以加 `--quiet-deps` 和 `--silence-deprecation=import`。在官方改用 `@use` 之前不用自己硬改。

只想換主題色、不想裝 Sass 的話，5.3 很多樣式吃 CSS 變數，直接覆蓋也行。改 `--bs-primary` 不會連按鈕一起變，按鈕要改它自己的 `--bs-btn-bg` 這些。

---
訂正：舊版的範例少了 5.3 需要的檔案，「放在前面」的 map-merge 只給了一個參數會編譯失敗。

[官方的 Sass 客製化文件](https://getbootstrap.com/docs/5.3/customize/sass/)寫得很完整，改之前可以先看一遍。
