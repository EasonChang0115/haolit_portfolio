# 舊文章查錯報告

範圍是全部 67 篇原文（原站 repo 的版本，2026-12-26 檢查）。67 篇都要上線，建議只分「訂正」和「大改」；3 篇樣本已改寫。大改 58 篇、訂正 6 篇、已改寫 3 篇。

## 查了什麼、沒查什麼

- 程式碼：把原文 569 個程式區塊抽出來，351 個 JavaScript 區塊用 Node 26 做語法檢查和隔離執行（158 段跑得完、126 段丟錯、53 段語法錯、14 段是 ES module 只查語法）。丟錯的很多是因為片段缺前文、需要瀏覽器或是刻意示範，表裡只寫我判斷是真的問題的。CSS、HTML、JSX、Vue、Python、shell 指令大多沒有執行，各列有寫。第二階段改寫每一篇時要把最後放上去的範例實跑。
- 連結：原文 643 個網址逐一請求。403 多半是網站擋自動請求，一律當未確認。舊站網域 haolit.cc 已經解析不到，所有自連和放在上面的圖片、作品都失效。
- 官方文件：表裡方括號是參考文件。我逐字比對過內文的是 React useEffect／useEffectEvent、MDN this／bind／IntersectionObserver／X-XSS-Protection／X-Frame-Options／script／popover／anchor positioning、express-session、Lerna、Docker、Sass、Bootstrap 3、vue-i18n、React 17。其他條目是依我對規格的了解加上對應文件連結，改寫該篇時要再逐條對過，目前視為未確認。
- 錯字只列代表性的，改寫時整篇順過。
- 沒有看到真的帳號、金鑰或密碼。20240130 有一行遮蔽過的 API key 佔位字串和幾張 OpenAI 後台截圖（金鑰是遮住的，改寫時建議不放）。
- 4 篇原文（20230918_1、20230921_1、20230922_1、20240223_1）的 CodePen 內嵌後備文字有完整本名；目前 content/articles 裡沒有，搬另外 3 篇時要拿掉。

## 最嚴重的錯誤

照著做會得到錯的結果或有安全風險的：

1. string-search-kmp-bm-aho-corasick：Boyer-Moore 實作會無窮迴圈或給錯答案，站上現有版本的效能結論建立在它上面。
2. bubble-sort-and-complexity：排序程式寫成 data[j + i]，排不出正確結果。
3. react-virtual-dom：對 const 做 ++、用了沒宣告的變數，diff 跑不起來。
4. security-headers、xss：建議啟用已淘汰的 X-XSS-Protection；nginx 設定用了 Apache 語法。
5. csrf：攻擊原理和防禦有錯（說能讀到資料、說 JS 能改 Referrer）。
6. css-anchor-position：整篇語法已經改版，現在照抄沒有效果。
7. design-pattern-adapter、design-pattern-factory、design-pattern-facade：示範程式有語法錯或根本沒呼叫到。
8. js-this（已改）：多處宣稱的輸出和實際不同。
9. lerna-packages：主要指令在現行版本已移除。

## 逐篇

| 篇 | 技術錯誤、過時內容 | 程式碼能不能跑 | 失效連結 | 錯字 | 疑似引用他人 | 建議 |
| --- | --- | --- | --- | --- | --- | --- |
| 20190514_1<br>js-execution-context | 「方程式物件」應為函數；註解寫 d is not defined 但變數是 a；「非同步是假的」不成立，瀏覽器 API 確實並行 [ES-loop] | 一段語法錯（function b() ={}）；多段 ReferenceError／TypeError 是刻意示範，改寫時逐段標清楚 | john-dugan 連不上；舊站自連 | 在/再、得/的 | 英文定義取自 Udemy 課程 | 大改 |
| 20190514_2<br>js-types-and-operators | 原始型別寫 6 個，現在 7 個（少 BigInt）[MDN-prim]；null 寫成 NULL；== 與 Object.is 的說明會誤導；預設值改用預設參數或 ?? | function +(a,b){} 語法錯；Boolean(NULL) 丟 ReferenceError（實跑） | 雲端硬碟圖連結未確認 | 有 | Udemy | 大改 |
| 20190514_3<br>js-objects-and-functions | 「匿名函數表達式沒有 name」錯，實跑 name 是變數名；「call by reference」應是 call by sharing；if 當運算式是 SyntaxError 不是 undefined；JSON 與物件實字的關係講太滿 | 一段語法錯（var a = if）；anonymousGreet is not a function（實跑） | 圖片外連他人部落格 | 有 | Udemy、pjchender 圖片 | 大改 |
| 20190514_4<br>css-scroll-boundary | IntersectionObserver callback 並非只呼叫兩次，一開始 observe 就會呼叫 [MDN-io]；scroll-behavior 支援度敘述過時 | DOM 範例需瀏覽器，未執行；一段語法錯 | 空的 CodePen 連結；CodePen 回 403（擋機器人，未確認）；zhangyunling 503 | loadash | 部分選項說明為簡中轉來 | 大改 |
| 20190516_1<br>js-by-value-by-reference | 物件是「傳址」說法錯，應為 call by sharing；spread parameter 應為 rest parameter；說 arguments 過時太強 | 一段缺引號語法錯；兩段因印出 window 在測試環境丟循環參照 | Udemy | 有 | MDN 引文 | 大改 |
| 20190518_1<br>js-iife-and-closure | sayHiLater 應印 0,1,2；switch(arguments.length === 1) 寫法錯；'last' 被當字串 | 物件裡多分號的語法錯（2 段）；addMethod 範例要整段併跑 | Udemy | fucntion | addMethod 出自 John Resig《Secrets of the JavaScript Ninja》，要標出處 | 大改 |
| 20190520_1<br>js-this | 建構函數沒賦值卻宣稱印出有值；apply 借用時屬性大小寫不同，實際是 undefined undefined；let 宣告不會掛到 window；partial application 誤稱 currying | 新版 14 段 JS 全部實跑過 | 原有連結保留可開者 | consloe、enginee | Udemy 課程架構 | 已改寫（樣本） |
| 20190523_1<br>vuepress-setup | VuePress 1.x 時期寫法；現在新專案看 VitePress 或 VuePress 2 | 設定檔多段缺逗號（語法錯）；需重做並實跑 | vuepress 中文設定頁 404；自家圖失效 | 有 | 官方文件範例 | 大改 |
| 20190524_1<br>js-functional-programming | arr 未定義（應為 arr1）；其餘觀念可留 | arr 那段 ReferenceError（實跑） | Udemy | loadash | Udemy | 大改 |
| 20190527_1<br>js-prototype-inheritance | 「所有物件都有 prototype 屬性」錯，應分 [[Prototype]] 與函數的 .prototype；getFullName 輸出大小寫錯；唯讀屬性在嚴格模式寫入會丟錯 | polyfill 有 function.prototype 語法錯；consloe 導致 ReferenceError；this.name; 沒賦值 | MDN 圖與 zh-TW defineProperties 404 | consloe | Udemy | 大改 |
| 20190603_1<br>js-creating-objects | class 不一定要寫 constructor；static 方法的註解指錯對象；ES5 繼承漏掉 constructor 重設 | LastName 未定義（2 段）、重複宣告 Person | codertw 參考未確認 | 有 | codertw | 大改 |
| 20190609_1<br>web-worker | Application Cache 已移除；缺 module worker、structured clone（函數會 DataCloneError）、transferable [MDN-worker] | 需瀏覽器，未執行；imprtScripts 拼錯 | https://~.js 是示意字串 | imprtScripts | 開頭段落疑似簡中轉繁，逐字出處未確認 | 大改 |
| 20190621_1<br>vue-two-way-binding | Vue 3 改用 Proxy [Vue-reactivity]；Angular 髒檢查講成 setInterval 錯 | 多段是類別片段單獨貼，無法單跑；需組起來重驗 | CodePen 403（未確認） | 有 | 疑似轉自掘金 | 大改 |
| 20190724_1<br>js-callback | $.ajax 參數寫法錯（要放 data）；error 與 err 混用；isjs.cn 已失效 | 失敗分支會 ReferenceError | isjs.cn 404 | fuction、Promsie | medium 圖片外連 | 大改 |
| 20190731_1<br>js-array-methods | 寫七個方法；forEach 不能用 break 或 continue 跳出；缺 toSorted、at、groupBy | ans2、reducePlus 重複宣告（語法錯）；peopleArray 需併前段才能跑；filter 去重實跑正確 | 自連 | 標題「處裡」 | 多段沿用卡斯伯教學範例，要標出處 | 大改 |
| 20190808_1<br>nuxt-docker-deploy | Node 10、Nuxt 2 皆停止維護 [Node-rel]；缺 build 步驟 | 未建 image 驗證舊版；改寫時用 Nuxt 4 實跑 | jonathanmh、cloudinary 圖 404 | 指令大小寫 | 步驟參考 jonathanmh | 大改 |
| 20191210_1<br>nodejs-intro | Current 不是「測試版」；安裝改目前 LTS [Node-rel]；Node 定義不精確 | 無可執行範例 | oodles 403（未確認） | 有 | imgur 圖來源未確認 | 大改 |
| 20191213_1<br>nodejs-modules | 「不能用 import」已過時，Node 原生支援 ESM，也能 require(esm) [Node-modules] | require 範例需多檔案，未併跑；重複宣告 app（片段） | medium 403（未確認） | 有 | require／import 對照表抄自網路 | 大改 |
| 20191223_1<br>nodejs-http-server | url.parse 是 legacy API，改 new URL [Node-url]；writeHead 狀態碼傳字串 | 未啟動伺服器驗證 | medium 403（未確認） | 標題全形 Ｈ | 否 | 大改 |
| 20200130_1<br>js-promise | then callback 是 microtask；catch 範例的輸出註解錯；缺 async/await、allSettled、any | 第一段語法錯；Promise 基本段實跑可 | rawgit 圖 502、eyesofkids 401 | 有 | 信任問題一節取自 You Don't Know JS 脈絡，要標 | 大改 |
| 20200220_1<br>bubble-sort-and-complexity | data[j + i] 應為 j + 1，實跑 [3,2,1,5,4,0] 排不好；虛擬碼方向與內文相反；「氣泡排序最差」「O(n)=n²」寫法錯 | 兩版都有同一個 bug | csie.ntnu 404 | 有 | 否 | 大改 |
| 20200317_1<br>cookie-and-session | express maxAge 單位是毫秒 [express-session]；應讀 req.cookies、req.session；httpOnly 不防使用者自己改；缺 SameSite、MemoryStore 不可用於正式環境 | request.cookie、conosle 會出錯；未啟動伺服器 | medium 403（未確認） | 標題「腳色」、GTM | 否 | 大改 |
| 20200323_1<br>js-event-loop | 無窮迴圈是卡住不是記憶體溢出；process.nextTick 只在 Node；缺 queueMicrotask；render 不是每個 task 後都發生 [HTML-loop] | iframe 為演講影片 | medium 403（未確認） | 有；日期與舊路徑年份不一致 | medium、yu-jack | 大改 |
| 20210106_1<br>lerna-packages | lerna add／bootstrap／link 在 v9 移除，改用套件管理器 workspaces [Lerna-legacy]；public 應為 publish；-d 應為 -D | 指令未執行；JSON 範例多引號 | 自連 | 有 | 否 | 大改 |
| 20210108_1<br>lerna-commit-convention | commitizen 與微軟、Angular 的說法錯；husky hooks 設定是舊版寫法 | 設定未驗證 | jianshu 404 | 有 | 否 | 大改 |
| 20210425_1<br>docker-intro | LXC 說法過時；映像檔有分架構 [Docker-multi]；容器共用 kernel [Docker-overview]；「望其項背」用反 | 新版範例實際 build、run、curl、exec 過 | 連結皆可開 | 佈署、得效率 | 原開頭疑似取自舊版《Docker 從入門到實踐》（該書已改版，未能比對）；示意圖來源待確認 | 已改寫（樣本） |
| 20210606_1<br>docker-basic-commands | tail -f /dev/null 是讓容器不結束，不是寫 log；容器停止後不會自動清掉（要 --rm） | 指令未逐一執行，改寫時要跑 | 自連 | MYSOL | repository／registry 段落取自同一本書 | 大改 |
| 20210606_2<br>dockerfile-instructions | RUN 在目前 WORKDIR 執行；ENTRYPOINT 可用 --entrypoint 覆蓋 [Dockerfile]；ENV 舊格式不建議；BuildKit 已是預設 [BuildKit] | 覆蓋 CMD 的示範少一個參數；未 build | 自連 | 有 | 否 | 大改 |
| 20190716_1<br>thef2e-pomodoro | Vue CLI 時期做法 | 無完整程式 | 作品與原始碼連結失效、音效庫連結 404；改寫時拿掉 | 有 | 活動題目要標 The F2E | 大改 |
| 20190722_1<br>thef2e-freecell | 發牌程式第二個迴圈一直塞同一欄 | 片段需併完整專案，未執行 | 作品 haolit.cc 失效、維基與活動頁 404／503 | 有 | 否 | 大改 |
| 20210427_1<br>solid-principles | LSP 範例沒示範到違反；ISP 段落語意不清；DIP 引用的是 GoF 的話 | O/C 範例 role 未定義、save() 沒本體（語法錯） | softnshare 圖 404 | Studnet、里斯科夫換人 | 定義句取自網路，要標 | 大改 |
| 20210511_1<br>bootstrap5-rwd | CDN 停在 5.0.0，現為 5.3 系列 | 未執行 | 自己的 GitHub 範例 404，拿掉 | 有 | 課程筆記 | 大改 |
| 20210514_1<br>design-pattern-facade | fabric 座標屬性是 left／top；新版匯入方式不同 | 物件裡用逗號接 return 語法錯；const 重新賦值會 TypeError | kancloud 522、gitbook 401 | DESSIGN | 引用《Design Patterns》要標 | 大改 |
| 20210515_1<br>design-pattern-adapter | return new ThirdCat().jump 沒呼叫，adapter 實際沒作用 | conosle 導致 ReferenceError（實跑） | gitbook 401 | conosle、未寫完的條列 | 否 | 大改 |
| 20210520_1<br>design-pattern-strategy | 「聚合」「組合」用詞混用 | 基本範例實跑正常 | researchgate 403（未確認）、medium 403 | 有 | 結構圖來自 ResearchGate，要標或重畫 | 訂正 |
| 20210520_2<br>bootstrap5-grid | Bootstrap 3 起就是 mobile first，不是 5 才改 [BS3]；斷點名稱敘述不精確 | HTML 範例未在瀏覽器驗證 | 自連 | 有 | 否 | 大改 |
| 20210525_1<br>design-pattern-bridge | 觀念可留 | Drawing 段實跑正常；Shap、Implememtor 拼字 | dofactory 憑證過期、twmht 404、gitbook 401 | 耦/偶 | dofactory | 訂正 |
| 20210530_1<br>bootstrap5-customize | Sass @import 已宣告棄用 [Sass-import]（Bootstrap 5.3 仍用它，要說明）；map-merge 改 map.merge | 未編譯；「放前面」範例 map-merge 只給一個參數 | 自連 | 有 | 截圖取自 Bootstrap 原始碼 | 大改 |
| 20210605_1<br>p5js-intro | p5.js 2.x 已發布，寫法要標版本；windowWidth 是變數 | 未執行 | 封面與 creativecoding 連結 404、openprocessing 403 | 有 | 圖片取自 course.creativecoding.in | 大改 |
| 20210607_1<br>p5js-drawing-tools | arc 從右側起順時針，原文方向寫反；ellipse 參數是寬高 | 未執行 | 封面 404 | h 長 | 常數表抄自參考文件 | 大改 |
| 20210612_1<br>design-pattern-factory | 「改善 Factory 缺點」應指 Simple Factory | 抽象工廠範例語法錯；McdonladChipStore 未定義（實跑） | gitbook 401、newthinktank 轉址 | consoel、Mcdonlad | 否 | 大改 |
| 20210625_1<br>vue3-i18n | vue-i18n 現為 11，@next 安裝法過時；Composition API 要 legacy: false、locale 要 .value [vue-i18n] | 一段語法錯（...）；未建專案驗證 | 自連 | 有 | 否 | 大改 |
| 20210701_1<br>react-hooks-vs-class | 「複雜狀態建議用 class」與現行 React 建議相反 [React-class]；cleanup 時機敘述錯 | JSX，未執行 | overreacted zh-hans 404 | 有 | 生命週期圖出自 wojtekmaj，要標 | 大改 |
| 20210707_1<br>react-reselect | Reselect 不是 Redux middleware [Reselect]；要補 RTK 與 Reselect 5 | 需 store，未執行 | 壞掉的 Markdown 連結、hipacloud 憑證錯誤 | 有 | zhihu、hipacloud | 大改 |
| 20210726_1<br>react-virtual-dom | 缺 break；新 children 比舊的長時不處理；React 現行是 Fiber | const initailIndex 被 ++ 會 TypeError；walk 裡 patches 未定義 | books.com 403、自連 | initailIndex | 可能參考《前端工程：進階大師指南》，未確認 | 大改 |
| 20210826_1<br>react-synthetic-event | 以 React 17 原始碼解說；委派到 root 正確 [React17]，事件優先級名稱與排序錯；「Vue 用 proxy 存事件」錯 | 片段，未執行 | react.bootcss 兩個、ayqy 404 | 有 | 原始碼取自 React | 大改 |
| 20210903_1<br>csrf | CSRF 讀不到回應；「JS 可改 Referrer」錯；SameSite 預設行為要更新 [SameSite][OWASP-CSRF] | 攻擊示範未執行；一段語法錯 | blocktempo 圖 404 | doucment | 圖片外連 | 大改 |
| 20210905_1<br>ssrf | 防禦要補白名單、擋內網與 metadata IP、關 redirect [OWASP-SSRF] | await 寫在非 async 裡；未啟動伺服器 | blocktempo 圖 404 | 27.0.0.1 應為 127.0.0.1 | medium 圖片 | 大改 |
| 20210906_1<br>security-headers | X-XSS-Protection 已淘汰 [MDN-XXSS]；ALLOW-FROM 已廢 [MDN-XFO]；nginx 要用 add_header；report-uri 由 report-to 取代 [MDN-report]；Helmet 9 API 不同 | 設定片段未套用驗證 | blocktempo 圖、MDN zh-TW MIME 頁 404 | POSR | 截圖取自他站 | 大改 |
| 20210908_1<br>xss | 不該再建議 X-Xss-Protection: 1 [MDN-XXSS]；HTML entity 漏分號；「同源政策漏洞」說法不對 [OWASP-XSS] | 示範碼 <scritp> 拼錯、innerHtml 大小寫錯，跑不起來 | blocktempo 圖 404 | httpOny、scritp | 多張概念圖來源未確認 | 大改 |
| 20210930_1<br>tailwind-vs-bootstrap | Tailwind 現為 4，設定方式不同 [TW4]；表格「IE 支援」等要更新 | HTML 範例未在瀏覽器驗證 | 封面 404、hiskio 網域失效 | 拓展、bootstarp | hiskio 比較 | 大改 |
| 20211008_1<br>webpack5-config | npm install 要 -D 且要裝 webpack-cli；[hash] 建議 [contenthash]；「Webpack 4 後改為 Module」說法錯 [webpack-mode] | 未建專案實跑，改寫時要跑 | 自連 | 接者、prodution | 圖取自官網 | 訂正 |
| 20211031_1<br>critical-rendering-path | 「CSSOM 完成才執行 JS」等敘述要對 [CRP] 重核；DOMContentLoaded 與 load 要分清 | HTML 範例無可驗輸出 | 三張 developers.google.com 圖失效、zh-TW getComputedStyle 404 | 因次、引此、仔入 | 圖取自 Google Web Fundamentals，要重畫 | 大改 |
| 20211122_1<br>optimize-critical-rendering-path | async／defer 不是都不停止解析：async 下載完會中斷解析；defer 在 DOMContentLoaded 前執行 [MDN-script] | JSX 片段缺 Suspense 匯入、'React' 大小寫錯 | 缺一張圖 | COSSOM、asyc、inlin | Google 與他站圖 | 大改 |
| 20220125_1<br>frontend-seo | meta keywords 對 Google 無效 [Google-meta]；「一個網站一個 h1」不是硬規則 | Microdata 範例未驗證 | gushiciku 兩個失效、frankchiu 圖與 deltamarketing 404 | 有 | 多張他站截圖 | 大改 |
| 20220418_1<br>jsdoc | @param 寫法多了冒號；「不裝 TypeScript 也能檢查」要說明是編輯器內建 | 型別檢查未用 tsc 驗證，改寫時要跑 | medium、npmjs 403（未確認） | 當案 | jb51、官方文件 | 訂正 |
| 20230106_1<br>http-cache | Push Cache 已無意義，Chrome 移除 Server Push [Chrome-push]；no-store 與 no-cache 要分清 [MDN-cache]；meta http-equiv 控不了 HTTP 快取；ETag 段落不清 | 片段 | 自連、csdn 類來源 | 雜揍、cilent | 整段取自他站，需重寫 | 大改 |
| 20230115_1<br>what-happens-after-url | 順序與細節要重整（DNS、TLS、HTTP/3）；只有 200 會快取的說法錯 [MDN-cache] | 無程式 | csdn 521、自連 3 個 | 接者、才回 | 多張他站圖 | 大改 |
| 20230810_1<br>async-components | 「Router 會自動非同步載入」要寫清楚是動態 import 造成 [Vue-async]；federation 套件 1.4.1 近況要註明 | 片段，未建專案 | medium 封面圖 | 那麽 | 定義句取自 Vue 文件 | 訂正 |
| 20230910_1<br>five-css-features | clamp 是 max(MIN, min(VAL, MAX))，原文寫法對但文字說反 [MDN-clamp]；:is 不是「子層選取器」；:has 支援度過時 | CSS 未在瀏覽器驗證；aboslute 拼錯會讓遮罩失效 | 封面 benesse 圖 | aboslute、marging | 封面圖來源不明 | 大改 |
| 20230918_1<br>html-popover-api | popover 預設是 auto、按鈕預設 toggle [MDN-popover]；Popover API 已廣泛支援 | translate: transform(...) 是無效 CSS；HTML 區塊混 // 註解；(event: T) 是 TS 寫法 | CodePen 403（未確認） | domo、poperover | unsplash 封面 | 大改 |
| 20230921_1<br>css-anchor-position | anchor-default、@position-fallback、anchor-scroll 已改名或移除，現行是 position-anchor、position-try [MDN-anchor]；不需再開 flag | 舊語法現在跑不起來（依文件，未在瀏覽器驗證） | 封面圖 410 | 有 | Chrome 部落格 | 大改 |
| 20230922_1<br>react-memo-usage | useMemo 依賴 data 的註解講反；要補 React Compiler [Compiler]；css 標籤是誤植 | useMemo 範例少了 { ，語法錯 | medium 403、CodePen 403（未確認） | Rect.memo、離清 | 示意圖取自 medium | 大改 |
| 20230930_1<br>js-memory-leaks | 事件監聽「會防止 GC」要寫清楚條件；measureUserAgentSpecificMemory 需要跨來源隔離；「stack 放原始值」過度簡化 [MDN-memory] | 錄音範例需瀏覽器麥克風，未執行；Map 範例實跑可 | medium 403（未確認） | 值到、這中 | 圖取自 ditdot 等 | 訂正 |
| 20240129_1<br>string-search-kmp-bm-aho-corasick | BM 實作是壞的：隨機字串 2000 組裡 1334 組跑不完（無窮迴圈）、698 組答案和 indexOf 不同（兩類有重疊），文中的效能比較因此不可信；BM 最壞也不是 O(N+M) | KMP 2000 組全對，BM 如左；buildTrie 的輸入檢查永遠不成立；BM 的 bad character table 迴圈多跑一次、拿陣列比大小。Aho-Corasick 正確性和效能數字未重測 | unsplash 封面 | 場景「使得」 | 否 | 大改 |
| 20240130_1<br>openai-customer-service-bot | LangChain 現為 1.x，ConversationalRetrievalChain、舊匯入路徑已過時；Fine Turning 應為 Fine-tuning | 需 API key，未執行 | ithelp、zhihu 403（未確認） | 索性的、近來 | 範例 PDF 為市政府公開文件；金鑰截圖是遮蔽的 | 大改 |
| 20240223_1<br>react-useeffect-dependencies | dependencies 不是效能手段而是同步 [React-effect]；空陣列在 StrictMode 會多跑一輪 | 各種寫法用 React 19 + jsdom 實跑過；CodePen 內容未確認 | CodePen 403（未確認） | denpendecis | 原無 | 已改寫（樣本） |

## 參考文件

[ES-loop]: https://html.spec.whatwg.org/multipage/webappapis.html
[MDN-prim]: https://developer.mozilla.org/en-US/docs/Glossary/Primitive
[MDN-io]: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
[MDN-worker]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
[Vue-reactivity]: https://vuejs.org/guide/extras/reactivity-in-depth.html
[Node-rel]: https://nodejs.org/en/about/previous-releases
[Node-modules]: https://nodejs.org/api/modules.html
[Node-url]: https://nodejs.org/api/url.html
[express-session]: https://github.com/expressjs/session#readme
[HTML-loop]: https://html.spec.whatwg.org/multipage/webappapis.html
[Lerna-legacy]: https://lerna.js.org/docs/legacy-package-management
[Docker-multi]: https://docs.docker.com/build/building/multi-platform/
[Docker-overview]: https://docs.docker.com/get-started/docker-overview/
[Dockerfile]: https://docs.docker.com/reference/dockerfile/
[BuildKit]: https://docs.docker.com/build/buildkit/
[BS3]: https://getbootstrap.com/docs/3.4/css/
[Sass-import]: https://sass-lang.com/documentation/breaking-changes/import/
[vue-i18n]: https://vue-i18n.intlify.dev/guide/advanced/composition.html
[React-class]: https://react.dev/reference/react/Component
[Reselect]: https://redux.js.org/reselect/
[React17]: https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html
[SameSite]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
[OWASP-CSRF]: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
[OWASP-SSRF]: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
[MDN-XXSS]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-XSS-Protection
[MDN-XFO]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options
[MDN-report]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/report-uri
[OWASP-XSS]: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
[TW4]: https://tailwindcss.com/docs/upgrade-guide
[webpack-mode]: https://webpack.js.org/configuration/mode/
[CRP]: https://web.dev/articles/critical-rendering-path
[MDN-script]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script
[Google-meta]: https://developers.google.com/search/docs/crawling-indexing/special-tags
[Chrome-push]: https://developer.chrome.com/blog/removing-push
[MDN-cache]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
[Vue-async]: https://vuejs.org/guide/components/async.html
[MDN-clamp]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp
[MDN-popover]: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
[MDN-anchor]: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Using
[Compiler]: https://react.dev/learn/react-compiler/introduction
[MDN-memory]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management
[React-effect]: https://react.dev/reference/react/useEffect
