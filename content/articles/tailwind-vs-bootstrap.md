---
title: Tailwind、Bootstrap 5 的區別
date: 2021-09-30
updated: 2026-12-26
topic: 前端
tags:
  - css
summary: 一個給元件、一個給工具類別。用同一張卡片比較兩種寫法，再看客製化、CSS 體積和什麼情況選哪個，內容以 Tailwind 4 和 Bootstrap 5.3 為準。
keyPoints:
  - "Bootstrap 提供做好的元件類別，Tailwind 提供單一用途的工具類別讓你自己組。"
  - "Tailwind 4 只產生專案裡實際用到的 class，設定改用 CSS 的 @theme 寫。"
  - "要快速做出後台可以選 Bootstrap，要做自己的設計系統 Tailwind 比較順手。"
faq:
  - q: "用 Tailwind 會不會讓 HTML 很長？"
    a: "會，解法是把重複的區塊抽成元件，而不是急著包成自訂 class。"
  - q: "Bootstrap 5 還需要 jQuery 嗎？"
    a: "不需要，Bootstrap 5 已經移除 jQuery。"
legacyPath: /blogs/frontEnd/2021/20210930_1.html
---

2021 年那半年 Tailwind CSS 的討論度一直上升。它是工具類別導向的框架，客製化程度高；Bootstrap 則是傳統用元件組 UI。

## 同一張卡片

### Bootstrap 5

```html
<div class="card" style="width: 24rem; margin: 30px;">
  <img src="https://picsum.photos/800/400" class="card-img-top" alt="範例圖片">
  <div class="card-body">
    <h5 class="card-title">Bootstrap 卡片元件</h5>
    <p class="card-text">來試著比較看看 Tailwind CSS 與 Bootstrap 5 的差別吧</p>
    <a href="#" class="btn btn-primary">神秘連結</a>
  </div>
</div>
```

用[卡片元件](https://getbootstrap.com/docs/5.3/components/card/)很快就有樣子。導覽列、麵包屑、按鈕也一樣，照文件貼就能做出網站原型。缺點是很容易和別人的網站長得很像。

### Tailwind CSS

```html
<div class="m-5 max-w-sm overflow-hidden rounded-sm shadow-lg">
  <img class="w-full" src="https://picsum.photos/800/400" alt="範例圖片">
  <div class="px-6 py-4">
    <div class="mb-2 text-xl font-bold">Tailwind CSS 卡片</div>
    <p class="text-base text-gray-700">來試著比較看看 Tailwind CSS 與 Bootstrap 5 的差別吧</p>
  </div>
  <div class="px-6 pb-4">
    <button class="rounded-sm bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700">神秘連結</button>
  </div>
</div>
```

裡面找不到任何叫 card 的東西，全部是工具類別排列組合出來的。

## 差在哪

**命名**。Bootstrap 提供做好的元件類別，Tailwind 提供單一用途的工具類別讓你自己組。用元件類別，想做第二種卡片就得另外想名字、覆蓋原本的樣式。Tailwind 不用想名字，代價是光看 class 不太知道這塊 UI 是什麼。

**體積**。Bootstrap 整包引入會帶到很多沒用到的元件。Tailwind 4 只產生專案裡實際用到的 class，設定改用 CSS 的 `@theme` 寫：

```css
@import "tailwindcss";

@theme {
  --color-brand: #5b21b6;
}
```

寫了之後就有 `bg-brand`、`text-brand` 可以用。以前的 `tailwind.config.js` 和 webpack 整合那些麻煩，現在裝 `@tailwindcss/vite` 或 CLI 就好。

**客製化**。Bootstrap 5 之後也有通用類別，但重心還是元件；要大改得動 Sass 變數，看 [Bootstrap 5 客製化]。

| | Tailwind 4 | Bootstrap 5.3 |
| --- | --- | --- |
| 主要提供 | 工具類別 | 元件，加上一些工具類別 |
| 內建元件和互動 | 無，另外找元件庫 | 有 |
| 客製化 | CSS 變數和 `@theme` | Sass 變數、CSS 變數 |
| 瀏覽器 | 只支援較新的瀏覽器 | 支援範圍較寬，不支援 IE |

官方的元件範本叫 [Tailwind Plus](https://tailwindcss.com/plus)（以前的 Tailwind UI），要付費。

## 怎麼選

對我來說兩個都不是用得特別頻繁，我比較偏向手刻。剛開始系統性學 SCSS 時，常去參考 Bootstrap 的格線和元件寫法，也整理了自己的開發庫。後來用 Tailwind 把常用的間距、顏色集中管理，老實說越來越喜歡這種寫法。

要快速做出後台可以選 Bootstrap，接案、迭代快、需要大量現成元件的情況也是（同類的還有 Ant Design、Element 這類元件庫）。要做自己的設計系統 Tailwind 比較順手，長期維護、客製化程度高的產品適合它。

---
訂正：舊版比較的是 Tailwind 2 和 Bootstrap 5.0，設定方式和支援範圍已更新。

[Bootstrap 5 客製化]: /articles/bootstrap5-customize
