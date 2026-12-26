/** 關於我頁面的公開資料。經歷的公司不放連結。 */
import { site } from '@/lib/site'

/** 關於我的主照片，來自舊站公開的照片。 */
export const PHOTO = {
  src: '/images/about/eason.webp',
  alt: 'Eason 背著背包站在木棧道上看風景的背影，四周是樹林，遠處有房屋和湖面',
  width: 1108,
  height: 1108,
}

/** 關於我的開頭兩段，llms.txt 的作者介紹也用第一段。 */
export const INTRO =
  '我從 2017 年開始做網站，從前端一路做到全端。設計過整個系統的架構，帶過前端團隊，現在在台達電子開發企業知識平台，把 AI 用進每天有人在用的搜尋和問答。'
export const CARE_ABOUT = '我在意的是結果：網站開得夠快、搜尋找得到答案、後面接手的人看得懂。'

/** 經歷、成果與技術的來源是 Eason 的履歷。有 `highlights` 的是近期的主要經歷。 */
export const EXPERIENCE: {
  company: string
  role: string
  period: string
  summary: string
  highlights?: string[]
  /** 在這裡做的作品（`src/data/works.ts` 的 slug）。 */
  work?: string
}[] = [
  {
    company: '台達電子',
    role: '全端資深軟體開發工程師',
    period: '2023 年 11 月到現在',
    summary: '開發企業級知識管理平台，前端、後端 API 到效能都負責。',
    highlights: [
      '參與搜尋架構和資料處理流程的優化，解決效能瓶頸。',
      '把 LLM 用在智慧搜尋和知識問答，讓使用者更容易找到對的答案。',
      '設計並測試 AI 機器人的回應流程，架構可以持續擴充新功能。',
      '為團隊導入 AI agent 開發流程，使用 skills 和類似 OpenSpec 的規格驅動開發。',
      '開發本地端的終端機 AI agent 工具，並串接地端模型。',
      '開發 AI 輔寫和輔評：幫使用者自動填入表單，審核時依各部門設定的 prompt 給出建議。',
      '開發 MCP 系統等 AI 應用。',
    ],
  },
  {
    company: '阿利恩',
    role: '資深前端工程師',
    period: '2021 年 11 月到 2023 年 10 月（前期兼職）',
    summary: '規劃多人會議與影音平台的前端架構，在多個專案擔任前端技術主導。',
    highlights: [
      '開發虛擬辦公室 SWise 的全部前端和桌面版，用 WebRTC、WebSocket 做即時互動，串接 Agora，後來換成 LiveKit。',
      '專案包含影音串流平台、後台管理系統和品牌網站，從需求分析做到交付。',
      '負責技術選型、開發規範和 Code Review。',
    ],
    work: 'swise',
  },
  {
    company: '版騰信息科技',
    role: '資深前端工程師、前端主管',
    period: '2019 年 2 月到 2022 年 2 月',
    summary: '從零設計服裝打版系統的整體架構，並帶領前端團隊開發。',
    highlights: [
      '用 Canvas 和 SVG 做出類似 Illustrator 的線上繪圖工具。',
      '網站開啟時間從 8 秒縮短到不到 1 秒。',
      '建立公司共用的 UI 元件庫、內部 npm 套件庫，以及自動測試和部署流程。',
    ],
    work: 'pattern-go',
  },
  {
    company: '良師塾',
    role: '前端工程師',
    period: '2018 年 5 月到 2019 年 1 月',
    summary: '和後端工程師、設計師一起做出建題、編卷，以及員工排班簽核系統。',
  },
  {
    company: '風尚數位',
    role: '前端工程師',
    period: '2018 年 1 月到 4 月',
    summary: '用 Vue 和 Laravel 改版官方網站，改成前後端分離，並製作節慶活動頁。',
  },
  {
    company: '泛科知識',
    role: 'PHP 網站工程師',
    period: '2017 年 8 月到 12 月',
    summary: '開發廣告管理和員工工時系統，也製作活動網頁。',
  },
]

export const EDUCATION = '清華大學南大校區，數學系學士'

export const SKILLS = [
  {
    group: '前端',
    items: [
      'JavaScript',
      'TypeScript',
      'Vue 2/3',
      'Nuxt',
      'React',
      'Next.js',
      'React Native',
      'Electron',
    ],
  },
  { group: '圖形與即時', items: ['Canvas', 'SVG', 'fabric.js', 'WebRTC', 'WebSocket'] },
  { group: '後端', items: ['Node.js', 'Express', 'PHP', 'MySQL'] },
  { group: 'AI', items: ['LLM 搜尋與問答', 'AI agent', 'MCP', '地端模型串接'] },
  { group: '流程', items: ['Docker', 'GitLab CI/CD', 'Lerna', 'webpack'] },
]

/** 首頁大數字以外的兩項成果。 */
export const RESULTS = [
  { title: '把 AI 用進搜尋', text: '在企業知識平台導入 LLM，做智慧搜尋和知識問答。' },
  { title: '從零做出繪圖軟體', text: '獨立規劃類似 Illustrator 的線上打版系統，並帶領前端團隊完成。' },
]

/** 首頁的大數字：線上打版系統的開啟時間。 */
export const SPEEDUP = {
  from: '8',
  to: '1',
  text: '線上打版系統的開啟時間。重新打包和延後載入之後，一開就能用。',
}

/** 舊站頁尾公開過的聯絡信箱，只用在寄信連結，不顯示在畫面上。 */
export const CONTACT_EMAIL = 's8710606@gmail.com'

/** 舊站公開過的個人頁面。 */
export const PROFILE_LINKS = [
  { label: 'GitHub', href: site.author.github },
  { label: 'CodePen', href: 'https://codepen.io/JasonChang/' },
  { label: 'Facebook', href: 'https://www.facebook.com/EasonChang0115' },
]

/** 聯絡信裡可以先寫的事，聯絡頁和合作頁共用。 */
export const CONTACT_TOPICS = ['想解決什麼問題，給誰用', '希望什麼時候上線', '大概的預算']
