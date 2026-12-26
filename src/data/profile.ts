/** 關於我頁面的公開資料。經歷的公司不放連結。 */
import { site } from '@/lib/site'

/** 關於我的主照片，來自舊站公開的照片。 */
export const PHOTO = {
  src: '/images/about/eason.webp',
  alt: 'Eason 背著背包站在木棧道上看風景的背影，四周是樹林，遠處有房屋和湖面',
  width: 1108,
  height: 1108,
}

export const EXPERIENCE = [
  { company: '台達電子', role: '資深軟體工程師', period: '2022 年 10 月到現在' },
  { company: '阿利恩', role: '前端工程師，前期兼職', period: '2021 年 2 月到 2022 年 10 月' },
  { company: '版騰信息科技', role: '主管，負責整體架構設計', period: '2019 年 2 月到 2021 年 10 月' },
  { company: '良師塾', role: '前端開發', period: '2018 年 5 月到 2019 年 1 月' },
]

export const EDUCATION = '清華大學南大校區，應用數學學士，2016 到 2020 年'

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
