/** 標籤網址用小寫；含中文的標籤另外指定英文網址。 */
const SLUGS: Record<string, string> = {
  六角學院: 'hexschool',
  團隊協作: 'teamwork',
  'AI agent': 'ai-agent',
  腦機介面: 'brain-computer-interface',
  長壽科技: 'longevity',
  影像處理: 'image-processing',
}

export const tagSlug = (tag: string) => SLUGS[tag] ?? tag.toLowerCase()
