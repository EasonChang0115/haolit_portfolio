/** 能幫忙的事，首頁和合作頁共用。只寫作品和經歷查得到的事。 */
export const SERVICES: {
  title: string
  description: string
  works: string[]
  more?: { href: string; label: string }
}[] = [
  {
    title: '網站與網頁系統',
    description: '用 React、Vue 做前端，例如線上測驗系統、在瀏覽器裡畫圖的打版工具。',
    works: ['liangshishu', 'pattern-go'],
  },
  {
    title: '手機與桌面 App',
    description: '用 React Native 做手機 App，或用 Electron 把網頁做成桌面版。',
    works: ['homary', 'swise', 'photo-cleaner'],
  },
  {
    title: '直播、視訊與即時訊息',
    description: '視訊會議、直播和聊天室的前端；做過的產品用到 WebRTC、WebSocket 和 AWS IVS。',
    works: ['swise', 'kaumaru'],
  },
  {
    title: '有 AI 功能的產品',
    description:
      '軍鬥牌的對戰 AI，我負責把對戰策略實作成程式；現在在企業知識平台用 LLM 做智慧搜尋和知識問答。AI 食譜 App homary 則是我做前端開發，也負責和業者溝通。',
    works: ['jundoupai', 'homary'],
    more: { href: '/about#experience', label: 'LLM 搜尋的經歷' },
  },
  {
    title: '架構設計',
    description: '在版騰信息科技擔任前端主管時，從零設計服裝打版系統的整體架構。',
    works: ['pattern-go'],
  },
]
