/**
 * 作品資料。只放查得到的事實，來源是舊站 new-haolit 的 Works/data.ts 和 Eason 的履歷；
 * 負責項目由 Eason 確認。`cover`、`story` 有資料才會出現在頁面上。
 */
export interface WorkImage {
  src: string
  alt: string
  width: number
  height: number
}

export interface AppCoverImages {
  title: string
  subtitle: string
  mascot: WorkImage
  screens: WorkImage[]
}

export interface Work {
  slug: string
  name: string
  /**
   * 大標題的排法：細體的前半、粗體的後半，再接名稱剩下的部分。
   * `thin + bold` 是列表上用的短名稱。
   */
  title: { thin: string; bold: string; rest?: string }
  /** 列表上的一句話。 */
  summary: string
  /** 列表上的技術。 */
  stack: string
  /** 作品頁標題下的說明。 */
  intro: string
  /** 接在 `intro` 後面的一小段；沒有分段故事的作品用。 */
  about?: string
  /** 「它能做什麼」。 */
  features: string
  tech: string
  /** 已結束服務的說明。 */
  ended?: string
  /** 還在營運或上架的說明。 */
  status?: string
  /** 產品官方網站；下載或其他入口另用 `link`。 */
  website?: string
  link?: { label: string; href: string }
  role: string
  /** 在哪家公司做的。 */
  company?: string
  /** 「我做了什麼」：各段有內容才顯示。 */
  story?: {
    problem?: string
    /** 可以分段。 */
    approach?: string | string[]
    result?: string
    gain?: string
  }
  /** 產品截圖（public/images/works/）。 */
  cover: {
    src: string
    alt: string
    width: number
    height: number
    /** 原圖小的時候，限制顯示寬度，高解析螢幕上才不會糊。 */
    maxWidth?: number
    /** 以原始吉祥物和實際 App 畫面排版，不修改產品圖片。 */
    app?: AppCoverImages
  }
}

/** 截圖比這個窄的作品（Kaumaru）放大會糊、裁切會切掉內容，列表改用粒子圖。 */
export const MIN_COVER_WIDTH = 900

export const WORKS: Work[] = [
  {
    slug: 'photo-cleaner',
    name: '糰糰整理 Tidy Hamster',
    title: { thin: '糰糰', bold: '整理', rest: 'Tidy Hamster' },
    summary: '在手機上找出相似與模糊照片，自己決定留下哪張',
    stack: 'React Native、Expo、Apple Vision',
    intro: '在裝置上整理相簿的 App。滑動挑選去留，也能查看相似、模糊、截圖與臨時用途照片。',
    features: '相似照片先分組，再挑選想保留的照片；模糊、截圖和臨時用途照片分開檢視，選入垃圾桶後再確認刪除。分析不需帳號，照片不傳到分析伺服器。',
    tech: 'React Native、Expo、TypeScript、Expo Router、Zustand、SQLite、Apple Vision（iOS）',
    role: '個人專案，Eason 設計與開發',
    status: '已於 2026 年 12 月 29 日在 App Store 上架，第一版以 iPhone 為主',
    website: 'https://tidyhamster.haolit.net/zh-hant/index.html',
    link: { label: 'App Store 下載', href: 'https://apps.apple.com/tw/app/id6852084271' },
    story: {
      problem: '連拍照片很像，卻不一定每一張都想留下。要把它們找出來，也要避免把景深、暗部或單純的背景當成模糊。',
      approach: [
        '我用 React Native 與 Expo 做相簿整理介面，結果存到裝置上的 SQLite。相似照片先以 pHash 找候選，iOS 再用 Apple Vision 的影像特徵距離確認；模糊判斷則使用分區的 Laplacian 變異數，加上曝光條件。',
        '掃描使用縮圖，限制同時進行的照片請求；裝置過熱或 App 進入背景時暫停。找出的結果交給使用者檢視，再決定要刪哪些。',
      ],
    },
    cover: {
      src: '/images/works/photo-cleaner/app-store-1.webp',
      alt: '糰糰整理 App 的滑動整理畫面，顯示待整理照片、建議與刪除、稍後、收藏、保留按鈕',
      width: 600,
      height: 1304,
      app: {
        title: '糰糰整理',
        subtitle: 'Tidy Hamster',
        mascot: {
          src: '/images/works/photo-cleaner/mascot-hello.png',
          alt: '糰糰整理的倉鼠吉祥物糰糰，舉手打招呼',
          width: 480,
          height: 480,
        },
        screens: [
          {
            src: '/images/works/photo-cleaner/app-store-1.webp',
            alt: '糰糰整理 App Store 公開畫面：一張一張慢慢滑，挑選照片去留',
            width: 600,
            height: 1304,
          },
          {
            src: '/images/works/photo-cleaner/app-store-2.webp',
            alt: '糰糰整理 App Store 公開畫面：很像的照片放在一起看，檢視分組與保留建議',
            width: 600,
            height: 1304,
          },
        ],
      },
    },
  },
  {
    slug: 'pattern-go',
    title: { thin: 'Pattern ', bold: 'Go', rest: '打版系統' },
    role: '前端主管，整體架構設計',
    company: '版騰信息科技',
    story: {
      problem:
        '服裝設計師需要在線上畫版型、管理版本，還要能讓企業內部簽核。瀏覽器要做到接近桌面繪圖軟體的操作，而且畫面不能卡。',
      approach:
        '我從零開發一套類似 Illustrator 的線上繪圖軟體，整體架構由我獨立規劃。向量編輯、圖層、縮放、對齊和即時渲染，背後都是大量的數學公式，我用 fabric.js 和 Canvas 把它們變成設計師順手的工具。後來我用 Vue 3 重構，把畫面資料的運算移到獨立的 Node 服務，減輕瀏覽器的負擔，也和 UI/UX 設計師一起改善提示、快捷操作和物件選取。',
      result: '網站開啟時間從 8 秒縮短到不到 1 秒。設計師可以更快產出設計稿和版型樣本。',
      gain: '這是我成長最多的專案。我讀的是數學系，在這裡第一次把數學和軟體真正用在一起，很多軟體知識也是從這個專案累積出來的。',
    },
    cover: {
      src: '/images/works/pattern-go.webp',
      alt: 'Pattern Go 官網首頁：「工作效率提高十倍，一秒取得打版紙樣」的標語，右側是打版工作室的等角插畫',
      width: 1920,
      height: 946,
    },
    name: 'Pattern Go 打版系統',
    summary: '從零做出類似 Illustrator 的線上服裝打版軟體，2023 年初結束服務',
    stack: 'Vue',
    intro: '服裝版型的線上繪圖 SaaS 服務。',
    features: '在線上繪圖就能快速打版，也可以透過網路分享給其他人。',
    tech: 'Vue 3、Nuxt、fabric.js、Node.js',
    ended: '2023 年初結束服務',
  },
  {
    slug: 'swise',
    title: { thin: 'S', bold: 'Wise', rest: '虛擬辦公室' },
    role: '全部前端開發、前端架構、桌面版',
    story: {
      problem:
        '遠端工作時，想問同事一句話也得先約會議。SWise 想把辦公室搬到網頁上，讓不同地點的人像坐在一起一樣工作。',
      approach: [
        '當初的前端全部由我開發，包括整體架構。語音和視訊走 WebRTC，一開始串接 Agora，後來換成 LiveKit；成員的位置和訊息用 WebSocket 即時同步。',
        '我也串接 Google API 做了即時字幕翻譯，讓說不同語言的同事能直接對話；另外用 Electron 做了桌面版，不開瀏覽器也能使用。',
      ],
      result: 'SWise 到現在還在營運，網頁版和桌面版都能使用。',
    },
    cover: {
      src: '/images/works/swise.webp',
      alt: 'SWise 日文官網首頁：左側是標語和說明，右側是虛擬辦公室畫面，同事的頭像圍著會議桌對話，旁邊是附日文翻譯的聊天字幕',
      width: 1440,
      height: 680,
    },
    name: 'SWise 虛擬辦公室',
    status: '目前在日本持續營運',
    summary: '走近就能說話的虛擬辦公室，目前在日本持續營運',
    stack: 'Nuxt、WebRTC、Electron',
    intro: '用瀏覽器就能進入的虛擬辦公室。把頭像移到同事旁邊就能開口說話，不用先約會議。',
    features:
      '現在的 SWise 可以靠近就對話、共享畫面、劃分會議區、自由調整樓層和空間，也有即時字幕翻譯、自動會議記錄和工時資料。',
    tech: 'Nuxt、WebRTC（Agora、LiveKit）、WebSocket、Electron、Google API',
    link: { label: 'swise.jp', href: 'https://swise.jp/' },
  },
  {
    slug: 'jundoupai',
    title: { thin: '軍鬥', bold: '牌' },
    role: '對戰 AI 實作、自動對戰系統開發',
    story: {
      problem:
        '軍鬥牌是一款實體桌遊，也要能在線上玩。沒有對手時，玩家要能和 AI 對戰；兩個玩家連線對戰時，又會遇到斷線、兩邊畫面不一致和作弊的問題。',
      approach: [
        '最主要的挑戰是和 AI 對戰的模式。當時還沒有 LLM 可以用，對戰邏輯和策略由團隊裡清大物理背景的夥伴設計，我負責把這些規則實作成程式，讓電腦真的能判斷局面、出牌。',
        '我也開發了自動配對和電腦代打，並支援 P2P 連線，處理斷線重連、畫面同步和防作弊，讓雙方能公平地打完一場。',
      ],
    },
    cover: {
      src: '/images/works/jundoupai.webp',
      alt: '軍鬥牌官網首頁：中央是遊戲標誌和「前往線上商店」按鈕，左右兩側是遊戲角色插畫',
      width: 1858,
      height: 800,
    },
    name: '軍鬥牌',
    summary: '在沒有 LLM 的年代，把對戰策略寫成會打牌的 AI',
    stack: 'Nest、Electron、Unity',
    intro: '一款主打虛實整合的桌遊。',
    features:
      '玩家收集稀有卡片解鎖成就，也可以線上對戰、觀看劇情。遊戲編輯器讓玩家自己編輯遊戲內容，再分享給其他玩家。',
    tech: 'Nest、Electron、Unity、P2P 連線、規則式對戰 AI',
  },
  {
    slug: 'homary',
    title: { thin: 'hom', bold: 'ary', rest: 'AI 食譜 App' },
    role: '前端開發、業者溝通',
    story: {
      problem:
        '每天想要煮什麼、清點冰箱、顧到營養，都要花時間。業者想用 AI 幫使用者省下這些步驟，做成一個手機 App。',
      approach:
        '我用 React Native 開發 App，並串接 OpenAI 的功能。這個專案最花心力的不是寫程式，而是和業者溝通：把想法一項一項確認清楚，變成真的做得出來的功能。',
    },
    cover: {
      src: '/images/works/homary.webp',
      alt: 'homary App 的四個日文畫面：冰箱食材追蹤、一週菜單、營養素分析圓餅圖、AI 食譜推薦的條件設定',
      width: 1000,
      height: 528,
    },
    name: 'homary AI 食譜 App',
    status: '在日本 App Store 上架',
    summary: '看冰箱裡有什麼，AI 幫你想今天煮什麼',
    stack: 'React Native、OpenAI',
    intro:
      '在日本 App Store 上架的 AI 菜單 App，由管理營養師監修。依照家裡現有的食材和營養均衡，建議要煮什麼。',
    features:
      '使用者可以記錄冰箱裡的食材和保存期限，AI 會依現有食材和營養均衡建議菜單。App 也能分析攝取的營養，並推薦適合的食譜。',
    tech: 'React Native、OpenAI',
    link: { label: 'App Store', href: 'https://apps.apple.com/tw/app/id6478513188' },
  },
  {
    slug: 'kaumaru',
    title: { thin: 'Kau', bold: 'maru', rest: '直播募資' },
    role: '前端開發、即時串流串接',
    story: {
      problem:
        '業者想做直播帶貨，讓觀眾邊看直播、邊聊天、邊買東西，而且要直接在網頁上使用，不用安裝 App。',
      approach:
        '我用 AWS IVS 串接即時影音串流。在網頁上做即時互動的限制比 App 多，只靠 WebRTC 還不夠穩定，所以我改用 WebSocket 補上不足的部分。',
      result:
        '解決這些問題後，平台正式上線。後來我也嘗試用 React Native 做 App 版，改善網頁的限制，可惜沒趕上在服務結束前推出。',
    },
    cover: {
      src: '/images/works/kaumaru.webp',
      alt: 'Kaumaru 的募資商品列表：寵物美容組和相機郵差包，各有募資進度條與日圓金額',
      width: 529,
      height: 282,
      maxWidth: 440,
    },
    name: 'Kaumaru 直播募資',
    summary: '像 TikTok 一樣邊看直播邊買東西，2023 年底結束服務',
    stack: 'Vue、AWS IVS',
    intro: '線上影音募資平台，讓使用者開直播販賣商品。',
    features:
      '使用者註冊後，可以購買平台提供的直播時數或次數，在固定時段開直播、販賣商品。影音串流使用 AWS IVS，並提供即時聊天室。',
    tech: 'Vue 3、AWS IVS、WebRTC、WebSocket、React Native（App 版嘗試）',
    ended: '2023 年底結束服務',
  },
  {
    slug: 'liangshishu',
    title: { thin: '良師', bold: '塾', rest: '線上教室' },
    role: '前端開發（前台、後台）',
    about: '我負責前台和後台網站的前端開發。前台讓學生線上測驗，後台讓老師建立題目、編排考卷。',
    cover: {
      src: '/images/works/liangshishu.webp',
      alt: '良師塾線上教室首頁：上方有每日作業、隨堂測驗、線上模擬考等選單，主視覺寫著「科技與教育的結合，締造無限的可能」',
      width: 1920,
      height: 911,
    },
    name: '良師塾線上教室',
    summary: '每日更新題庫，記錄作答時間和準確率',
    stack: 'React',
    intro: '用 React 建立的線上測驗系統。',
    features:
      '透過每日更新的題庫，讓學生和老師掌握學習進度。線上題庫有計時功能，記錄作答時間和準確率。',
    tech: 'React',
    link: { label: '線上教室', href: 'https://onlineclassroomdaily.liangshishu.com/' },
  },
]

/** 列表上的短名稱。 */
export const shortName = (work: Work) => work.title.thin + work.title.bold

export const getWork = (slug: string) => WORKS.find((work) => work.slug === slug)

/** 依清單順序的下一件，最後一件接回第一件。 */
export const nextWork = (slug: string) =>
  WORKS[(WORKS.findIndex((work) => work.slug === slug) + 1) % WORKS.length]
