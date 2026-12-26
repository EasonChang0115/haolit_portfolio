/** 導覽用的頁面清單：頁首、手機選單、頁尾共用。 */
const PAGES = {
  articles: { href: '/articles', label: '文章' },
  archive: { href: '/archive', label: '時間軸' },
  topics: { href: '/topics', label: '主題' },
  tags: { href: '/tags', label: '標籤' },
  search: { href: '/search', label: '搜尋' },
  projects: { href: '/projects', label: '作品' },
  services: { href: '/services', label: '合作' },
  about: { href: '/about', label: '關於我' },
  contact: { href: '/contact', label: '聯絡' },
}

/** 桌機頁首只放這幾個。 */
export const MAIN_LINKS = [PAGES.articles, PAGES.projects, PAGES.services, PAGES.about]

/** 手機選單：大字的主要頁面，下面接瀏覽文章的入口。 */
export const MENU_PRIMARY = [...MAIN_LINKS, PAGES.contact]
export const MENU_SECONDARY = [PAGES.archive, PAGES.topics, PAGES.tags, PAGES.search]

export const ALL_LINKS = Object.values(PAGES)
