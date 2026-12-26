/**
 * 作品資料。只放查得到的事實，來源是舊站 new-haolit 的 Works/data.ts。
 * `role`、`story`、`screenshots` 有資料才會出現在頁面上，沒有就整段不顯示。
 */
export interface Work {
  slug: string
  name: string
  /** 列表上的一句話。 */
  summary: string
  /** 列表上的技術。 */
  stack: string
  /** 作品頁標題下的說明。 */
  intro: string
  /** 「它能做什麼」。 */
  features: string
  tech: string
  /** 已結束服務的說明。 */
  ended?: string
  link?: { label: string; href: string }
  role?: string
  /** 「我做了什麼」。 */
  story?: string[]
  screenshots?: { src: string; alt: string; width: number; height: number }[]
}

export const WORKS: Work[] = [
  {
    slug: 'homeri',
    name: 'Homeri 智能食譜 App',
    summary: '用 AI 助理推薦食譜、記錄家庭營養',
    stack: 'React Native、OpenAI',
    intro: '一款主打虛擬助理的食譜 App。AI 助理會依照使用習慣，推薦更適合的食譜。',
    features:
      '使用者可以搜尋食譜和食材，用食譜記錄家庭的營養攝取。AI 助理會根據使用者的習慣，提供更適合的食譜。',
    tech: 'React Native、OpenAI',
    link: { label: 'App Store', href: 'https://apps.apple.com/tw/app/id6478513188' },
  },
  {
    slug: 'swise',
    name: 'SWise 虛擬辦公室',
    summary: '在網頁上開會、傳檔案、傳訊息',
    stack: 'Nuxt、WebRTC、Electron',
    intro: '網頁版的虛擬辦公室平台，讓同事在線上一起工作。',
    features:
      '在瀏覽器裡和同事進行視訊會議、分享檔案、傳即時訊息。另外有 Electron 版本，可以裝在桌面上使用。',
    tech: 'Nuxt 2、WebSocket、WebRTC、Electron',
    link: { label: 'swise.tw', href: 'https://swise.tw/' },
  },
  {
    slug: 'kaumaru',
    name: 'Kaumaru 直播募資',
    summary: '開直播、聊天、賣商品，2023 年底結束服務',
    stack: 'Vue、AWS IVS',
    intro: '線上影音募資平台，讓使用者開直播販賣商品。',
    features:
      '使用者註冊後，可以購買平台提供的直播時數或次數，在固定時段開直播、販賣商品。影音串流使用 AWS IVS，並提供即時聊天室。',
    tech: 'Vue 3、WebRTC、AWS IVS',
    ended: '2023 年底結束服務',
  },
  {
    slug: 'jundoupai',
    name: '軍鬥牌',
    summary: '能線上對戰，也能自己編輯內容的桌遊',
    stack: 'Nest、Electron、Unity',
    intro: '一款主打虛實整合的桌遊。',
    features:
      '玩家收集稀有卡片解鎖成就，也可以線上對戰、觀看劇情。遊戲編輯器讓玩家自己編輯遊戲內容，再分享給其他玩家。',
    tech: 'Nest、Electron、Unity',
  },
  {
    slug: 'pattern-go',
    name: 'Pattern Go 打版系統',
    summary: '在線上畫服裝版型、分享給別人，2023 年初結束服務',
    stack: 'Vue',
    intro: '服裝版型的線上繪圖 SaaS 服務。',
    features: '在線上繪圖就能快速打版，也可以透過網路分享給其他人。',
    tech: 'Vue 3',
    ended: '2023 年初結束服務',
  },
  {
    slug: 'liangshishu',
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

export const getWork = (slug: string) => WORKS.find((work) => work.slug === slug)

/** 依清單順序的下一件，最後一件接回第一件。 */
export const nextWork = (slug: string) =>
  WORKS[(WORKS.findIndex((work) => work.slug === slug) + 1) % WORKS.length]
