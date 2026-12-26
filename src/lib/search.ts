export interface SearchEntry {
  topic?: string
  slug: string
  title: string
  date: string
  tags: string[]
  summary: string
  text: string
}

export function toSearchText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?(span|iframe|br)\b[^>]*>/g, ' ')
    .replace(/^\s*(```.*|:::.*)$/gm, ' ')
    .replace(/^\s*(#{1,6}|>)\s*/gm, '')
    .replace(/[*`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const normalize = (value: string) => value.normalize('NFKC').toLowerCase()

export function searchArticles(index: SearchEntry[], query: string): SearchEntry[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []
  return index
    .map((entry) => {
      const fields: [string, number][] = [
        [normalize(entry.title), 8],
        [normalize(entry.tags.join(' ')), 4],
        [normalize(entry.summary), 2],
        [normalize(entry.text), 1],
      ]
      const scores = terms.map((term) =>
        fields.reduce((sum, [value, weight]) => sum + (value.includes(term) ? weight : 0), 0),
      )
      return { entry, score: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0) }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || b.entry.date.localeCompare(a.entry.date))
    .map((hit) => hit.entry)
}
