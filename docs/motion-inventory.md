# 現有動畫盤點

只記錄，還沒改。「重型」指動畫期間會持續用 JavaScript 計算，或擋住內容。以讀程式碼判斷，沒有做效能量測。

## 重型，建議拿掉或重做

| 位置 | 現在做什麼 | 為什麼重 | 建議 |
| --- | --- | --- | --- |
| `TransitionEffect.tsx` | 換頁時整頁蓋住，1.6 秒淡出 | 每次換頁都延後看到內容 | 改用 View Transitions |
| `AnimatedText.tsx` | 標題逐字浮現，先等 0.5 秒 | 最大的標題最晚出現，換頁後要等 | 標題直接顯示 |
| `LiIcon.tsx`、`Experience.tsx`、`Education.tsx` | 時間軸隨滾動畫線，每個項目各自監聽滾動 | 共 10 個滾動監聽 | 改成靜態線條，或 CSS scroll-driven animation |
| `Skills.tsx` | 16 個技能標籤從中心飛到定位 | 17 個動畫元件；手機上標籤互相重疊 | 改成一般清單 |
| `AnimatedNumber.tsx` | 數字用彈簧效果跑 3 秒 | 持續改寫文字；沒有 JavaScript 時是空白 | 直接顯示數字，或拿掉 |
| `ArticleCards.tsx` 的 `MovingImg` | 滑過文章標題時圖片跟著游標 | 每次滑鼠移動都更新；觸控裝置用不到 | 拿掉 |

## 可直接改用 CSS

| 位置 | 現在做什麼 | CSS 做法 |
| --- | --- | --- |
| `ProjectCards.tsx`、`ArticleCards.tsx` | 滑過時圖片放大 1.05 倍 | `transition` ＋ `:hover` |
| `Navbar.tsx` | GitHub 圖示上移、按下縮小 | `transition` ＋ `:hover`／`:active` |
| `Navbar.tsx` 手機選單 | 從中心放大出現 | `@starting-style` 或 `@keyframes` |
| `Logo.tsx` | 滑過時背景色循環 | `@keyframes` |
| `Experience.tsx`、`Education.tsx`、`Article` | 進入畫面時上移 | 直接拿掉最簡單 |
| `HireMe.tsx` | 圓形文字持續旋轉 | 已經是 CSS，但沒有尊重減少動態設定 |

## 其他

- 目前沒有任何動畫處理 `prefers-reduced-motion`。
- 上面都換掉後，可以移除整個 `framer-motion`。
- `TransitionEffectSweep.tsx`、`Skills.js`、`transitionEffect.css` 沒有被使用，先保留。
- `motion(Image)`、`motion(Link)` 是舊寫法，開發模式會提醒改用 `motion.create()`。
- 開發模式下（`pnpm dev`）系統偏好深色時，網站會變回淺色。升級前就有，正式版正常；原因在 `useThemeSwitch.ts` 先寫入預設值再讀取。
