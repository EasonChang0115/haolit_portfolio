---
title: 讓你網站被看見 - 前端 SEO
date: 2022-01-25
updated: 2026-12-26
topic: 前端
tags:
  - performance
  - SEO
summary: 前端可以幫 SEO 做的事：head 裡的標題、描述和 robots、語意化標籤、結構化資料、連結和效能。也整理哪些老說法現在已經不成立。
keyPoints:
  - "Google 搜尋不使用 meta keywords 標籤，它對收錄和排名沒有任何影響。"
  - "標題階層照順序寫對螢幕閱讀器很重要，但 Google 並沒有規定一頁只能有一個 h1。"
  - "結構化資料讓搜尋引擎看得懂頁面內容，有機會換來更豐富的搜尋結果。"
faq:
  - q: "不想讓某個頁面出現在搜尋結果，可以用 robots.txt 擋嗎？"
    a: "要用 noindex，而且那個頁面不能被 robots.txt 擋住，否則爬蟲讀不到 noindex。"
  - q: "加了結構化資料就一定有特殊版面嗎？"
    a: "不一定，結構化資料只是讓頁面有資格，要不要顯示由搜尋引擎決定。"
  - q: "meta description 會直接變成搜尋結果的摘要嗎？"
    a: "不一定，Google 主要從頁面內容產生摘要，description 比較貼切時才會採用。"
legacyPath: /blogs/frontEnd/2022/20220125_1.html
---

網站做好了，沒人看到豈不可惜。企業官網曝光率要高才有流量。前端把網站優化了、效能提升了、載入速度也竭盡所能地調過（[CRP](/articles/optimize-critical-rendering-path)）、RWD 體驗也變好了，可是搜尋頁面上的排名就是上不去，這時候就要去理解搜尋引擎的規則，還有它提供的提升方式。

SEO 就是 Search Engine Optimization。對前端來說，首要工作是把網頁結構化，同時顧好使用者體驗。

## `<head>` 標籤

```html
<head>
  <title>網頁標題</title>
  <meta name="description" content="這一頁在講什麼的摘要">
  <link rel="canonical" href="https://example.com/articles/seo">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
```

- `title`：每頁不一樣，直接講這頁是什麼。
- `description`：寫給人看的摘要。Google 主要從頁面內容產生摘要，description 比較貼切時才會採用。
- `canonical`：同一份內容有好幾個網址時，指出哪個是正本。

很多舊教學會叫你塞 `meta keywords`。不用了，Google 搜尋不使用這個標籤，對收錄和排名沒有任何影響。

### 不想被收錄

```html
<meta name="robots" content="noindex">
```

- `noindex`：不要把這頁放進搜尋結果。
- `nofollow`：不要順著這頁的連結爬。
- 兩個可以一起寫：`noindex, nofollow`。

沒寫就是可以收錄、可以跟連結，不必特地寫 `index, follow`。要注意 `noindex` 的頁面不能同時被 `robots.txt` 擋住，不然爬蟲根本讀不到那行。

### Open Graph

```html
<meta property="og:title" content="網頁標題">
<meta property="og:description" content="分享時顯示的描述">
<meta property="og:image" content="https://example.com/cover.png">
```

Facebook 這類平台分享連結時顯示的圖文就是讀這些。

## 語意化標籤

前端對 HTML 標籤應該很熟了。想想看，用 `div` 就能一直堆內容，何必要有 `article`、`h1`、`header`、`section`？就是要讓標籤有意義，結構清楚，機器比較好懂。

- `header`、`footer`：頁首和頁尾。
- `nav`：導覽選單。
- `main`：主要內容。
- `article`：一篇獨立的內容。
- `section`：有主題的區塊。
- `aside`：旁邊的附加內容。
- `time`：日期時間。

這些在開發時就可以架好，不必等要做 SEO 了再回頭改。

幾個注意事項：

- 標題照 `h1` 到 `h6` 的階層寫。這對螢幕閱讀器很重要；至於「一頁只能一個 `h1`，不然會扣分」，Google 的 [SEO 入門指南](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)說標題的數量和順序對搜尋並不是問題。
- 清單就用 `ul`、`ol`、`li`。
- 圖片寫好 `alt`，檔名也取有意義的，看不到圖的人和爬蟲都靠它。

## 結構化資料

有些搜尋結果比別人多了評分、價格、麵包屑，是因為網站放了結構化資料。搜尋引擎很聰明，但直接告訴它「這是作者、這是發布日期」還是清楚得多。

格式有 JSON-LD、Microdata、RDFa 三種，只要標得正確 Google 都接受，多數情況 JSON-LD 最好維護：

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "讓你網站被看見 - 前端 SEO",
  "datePublished": "2022-01-25",
  "author": { "@type": "Person", "name": "Eason" }
}
</script>
```

欄位查 [Schema.org](https://schema.org/) 和 Google 的[結構化資料說明](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)，寫完用 [Rich Results Test](https://search.google.com/test/rich-results) 驗一下。

## 連結

內部連結讓爬蟲找得到每一頁，也說明頁面之間的關係。用真正的 `<a href>`，不要只綁 `click` 事件換頁。連結文字寫清楚目的地，不要整站都是「點我」。壞掉的連結定期清。

外部連結（別人連到你）就不太是前端能單獨處理的，要跟 PM、營運、SEO 一起討論。

## SPA 要多看一眼

Google 會執行 JavaScript，但其他爬蟲和社群平台的預覽不一定會。內容要靠前端 JS 才長出來的頁面，考慮用伺服器端渲染或預先產生靜態頁。

## 效能

Google 的 Core Web Vitals 有三個指標，建議值是：

| 指標 | 量什麼 | 良好 |
| --- | --- | --- |
| LCP | 最大內容出現的時間 | 2.5 秒內 |
| INP | 互動到畫面回應 | 200 毫秒內 |
| CLS | 版面位移 | 0.1 以下 |

## 工具

- [Search Console](https://search.google.com/search-console/about)：看收錄狀況、搜尋字詞、有沒有錯誤。
- [PageSpeed Insights](https://pagespeed.web.dev/)：量效能和 Core Web Vitals。
- [Rich Results Test](https://search.google.com/test/rich-results)：驗結構化資料。
- [Google Analytics](https://analytics.google.com/)：分析流量。

要讓大家看到網站，不只是開發的事，產品、營運、UX/UI 都要一起研究。上面這些規則要注意，但最重要的還是網站的內容和品質。

*更正：舊版建議填 `meta keywords`、一個網站只能一個 `h1`，這兩點對 Google 搜尋都不成立。*
