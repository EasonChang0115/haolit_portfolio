---
title: Bootstrap 5 格線系統與通用類別
date: 2021-05-20
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - 六角學院
  - css
  - bootstrap5
summary: 格線系統統一了斷點和排版寫法。看 Bootstrap 5 的 container、row、col 怎麼搭、斷點有哪些，以及通用類別解決什麼問題。
keyPoints:
  - "格線系統讓排版變得簡單又快速。"
  - "Bootstrap 5 把一列切成 12 欄。"
  - "一列的欄位加總超過 12，超過的元素會自動掉到下一行。"
faq:
  - q: "元素設定的欄位加總超過 12 欄會怎樣？"
    a: "超過的元素就會自動掉到下一行。"
legacyPath: /blogs/other/2021/20210520_2.html
---

Bootstrap 的招牌之一就是格線系統。格線系統讓排版變得簡單又快速。有格線系統的框架很多，普及率卻遠不如它。

剛學前端一定聽過 RWD（Responsive Web Design），可是排版老是出問題：大螢幕和小螢幕切換不順、跟設計稿差一點點。我也是用 media query 做的啊！

原因通常是斷點太多、太隨興，沒有統整，重複的 CSS 一堆，別人想看懂就沒那麼容易。格線系統解決的就是這件事：斷點統一、少寫重複的 CSS、團隊寫法一致。

## container、row、col

Bootstrap 5 把一列切成 12 欄。元素決定自己佔幾欄，有的佔滿 12 欄，有的左邊 2 欄、右邊 10 欄。

![手繪圖：寬 960px 的格線，直的是欄 col，橫的是列 row，放不下的會換行](/images/posts/bootstrap5-grid/01.jpg)

- **container**：最外層，每個斷點有自己的 `max-width`，並置中。
- **row**：一列。
- **col**：欄，用 `col-4`、`col-6` 決定佔幾欄。

```html
<div class="container">
  <div class="row">
    <div class="col-12 col-md-5">側欄</div>
    <div class="col-12 col-md-7">內容</div>
  </div>
</div>
```

手機上兩塊各佔滿一列，寬度到 768px 以上變成左右並排。

那如果加總超過 12 欄呢？超過的元素就會自動掉到下一行。

底層是 flexbox。`row` 是 `display: flex` 加上 `flex-wrap: wrap`，`col-*` 用百分比分寬度。

## 斷點

| 名稱 | 中綴 | 視窗寬度 | container 最大寬度 |
| --- | --- | --- | --- |
| Extra small | 無 | < 576px | 100% |
| Small | `sm` | ≥ 576px | 540px |
| Medium | `md` | ≥ 768px | 720px |
| Large | `lg` | ≥ 992px | 960px |
| Extra large | `xl` | ≥ 1200px | 1140px |
| Extra extra large | `xxl` | ≥ 1400px | 1320px |

它是行動裝置優先，用 `min-width`：`col-md-5` 的意思是「768px 以上佔 5 欄」，再大也沿用，直到被更大斷點的類別蓋掉。行動裝置優先不是 5 版才有的，Bootstrap 3 就是了。

## 排版注意事項

- `row` 的直接子元素只放 `col`，內容放在 `col` 裡面。`row` 的負 margin 和 `col` 的 padding 是算好互相抵銷的。
- 不要在 `col` 上改寬度、左右 padding 或 margin，跑版找半天。上下間距可以調。想改欄距用 `g-*` 類別。
- 最外層記得 `container`。
- 版面留點彈性，需求一定會改。

## 通用類別

為什麼要有通用類別？假設按鈕和卡片都常常要調下方間距：

```css
.btn-mb1 { margin-bottom: 1rem; }
.btn-mb2 { margin-bottom: 2rem; }
.card-mb1 { margin-bottom: 1rem; }
.card-mb2 { margin-bottom: 2rem; }
```

元素一多、屬性一多，就要一直寫新的樣式。把「一個類別只做一件事」抽出來就好了：

```css
.mb1 { margin-bottom: 1rem; }
.mb2 { margin-bottom: 2rem; }
```

Bootstrap 內建很多這種類別，間距是 `mb-3`、`px-2` 這樣寫。`display` 的格式是 `.d-{breakpoint}-{value}`：

```html
<div class="d-inline">inline</div>
<div class="d-none d-md-flex">768px 以上才出現，而且是 flex</div>
```

通用類別還能配斷點做響應式，實在是太香了。

---

訂正：舊版說 Bootstrap 3、4 是桌機優先，其實 3 開始就是行動裝置優先。

參考資料

- [Bootstrap：Grid system](https://getbootstrap.com/docs/5.3/layout/grid/)
- [六角學院的中文文件](https://bootstrap5.hexschool.com/docs/5.0/layout/grid/)
