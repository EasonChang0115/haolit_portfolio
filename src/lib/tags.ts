/** 標籤網址用小寫；含中文的標籤另外指定英文網址。 */
const SLUGS: Record<string, string> = {
  六角學院: 'hexschool',
  團隊協作: 'teamwork',
  'AI agent': 'ai-agent',
}

export const tagSlug = (tag: string) => SLUGS[tag] ?? tag.toLowerCase()
