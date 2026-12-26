---
title: Bootstrap 5 與 RWD
date: 2021-05-12
updated: 2026-12-26
topic: 前端
tags:
  - javascript
  - 六角學院
  - css
  - bootstrap5
summary: 用 CDN 引入 Bootstrap 5、確認 CSS 和 JavaScript 都有載到、認識 Reboot 和用多個 class 組合樣式。原本是六角學院課程第一週的筆記，已更新到 5.3。
keyPoints:
  - "用 CDN 引入 Bootstrap 時，CSS 放在 head，JavaScript 用 bundle 版就會包含 Popper。"
  - "Bootstrap 用 Reboot 統一各瀏覽器的預設樣式，它的基礎是 Normalize.css。"
  - "Bootstrap 的做法是一個 class 管基本外觀，再疊其他 class 換顏色和大小。"
faq:
  - q: "viewport 的 meta 標籤可以省略嗎？"
    a: "不行，少了它手機會用桌面寬度排版，響應式的斷點不會照預期生效。"
  - q: "下拉選單或 modal 沒反應通常是什麼原因？"
    a: "多半是沒有載入 JavaScript，或是屬性還寫成舊版的 data-toggle。"
legacyPath: /blogs/other/2021/20210511_1.html
---

Bootstrap 是簡單好用的 RWD 框架，除了格線系統，還有很多互動元件，部分甚至不用改就能直接套進專案。很多人都是從它的原始碼學到格線和 SCSS 的操作。Bootstrap 5 更讓人眼睛一亮的是拿掉了 jQuery。

## 當時和現在

2021 年我在上六角學院校長的 Bootstrap 5 免費課程，線上直播、寫作業有人批改，這篇是第一週的筆記。當時的版本是 5.0.0，現在是 5.3 系列，多了深色模式和大量 CSS 變數。下面照 5.3 更新。中文文件可以看[六角版](https://bootstrap5.hexschool.com/)，新功能以[英文官網](https://getbootstrap.com/)為準。

## 安裝

CDN、下載編譯好的檔案、套件管理器（`npm install bootstrap`）三選一。CDN 是從別人的伺服器載入，省自己的流量。用 CDN 的最小頁面：

```html
<!doctype html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Bootstrap 5</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
  <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#demo">打開 modal</button>

  <div class="modal fade" id="demo" tabindex="-1" aria-labelledby="demoLabel" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="demoLabel">標題</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="關閉"></button>
        </div>
        <div class="modal-body">內容</div>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
```

按鈕是藍色的代表 CSS 載到了，按下去 modal 跳出來代表 JavaScript 也有。用 CDN 引入 Bootstrap 時，CSS 放在 `head`，JavaScript 用 `bundle` 版就會包含 Popper。正式環境建議照官網複製帶 `integrity` 的那行，鎖定檔案內容。

## CSS Reset

為什麼需要？規格沒有強制各瀏覽器的預設樣式要一樣，所以才有 [CSS Reset](https://meyerweb.com/eric/tools/css/reset/)、[Normalize.css](https://necolas.github.io/normalize.css/) 這些東西。Bootstrap 用 [Reboot](https://getbootstrap.com/docs/5.3/content/reboot/) 統一各瀏覽器的預設樣式，它的基礎是 Normalize.css。

## 用 class 組合

每種按鈕各寫一整套樣式很難維護：

```css
.btn-red { padding: 8px 16px; border-radius: 4px; background: red; }
.btn-blue { padding: 8px 16px; border-radius: 4px; background: blue; }
```

要改圓角得改兩個地方。拆開來組合：

```css
.btn { padding: 8px 16px; border-radius: 4px; }
.btn-red { background: red; }
.btn-blue { background: blue; }
```

Bootstrap 的做法是一個 class 管基本外觀，再疊其他 class 換顏色和大小，例如 `btn btn-primary btn-lg`。第一週學到的大概就是這套命名和組合方式，下一步看[格線系統]。

---
訂正：舊版停在 5.0.0；原本連到的 GitHub 範例已經不存在，改把完整頁面貼在文中。

[格線系統]: /articles/bootstrap5-grid
