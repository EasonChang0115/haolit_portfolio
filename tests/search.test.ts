import { describe, expect, it } from 'vitest'
import { searchArticles, toSearchText, type SearchEntry } from '@/lib/search'

const entry = (slug: string, over: Partial<SearchEntry> = {}): SearchEntry => ({
  slug,
  title: slug,
  date: '2020-01-01',
  topic: '前端',
  tags: [],
  summary: '',
  text: '',
  ...over,
})

const index = [
  entry('body', { text: '這裡提到閉包的用法' }),
  entry('title', { title: 'JavaScript 閉包' }),
  entry('tag', { tags: ['Docker'] }),
  entry('new', { date: '2024-01-01', text: '閉包' }),
]
const slugs = (query: string) => searchArticles(index, query).map((e) => e.slug)

describe('searchArticles', () => {
  it('中文子字串比對，標題優先，同分時新的在前', () => {
    expect(slugs('閉包')).toEqual(['title', 'new', 'body'])
  })
  it('不分大小寫與全形半形', () => {
    expect(slugs('docker')).toEqual(['tag'])
    expect(slugs('ＪＡＶＡｓｃｒｉｐｔ')).toEqual(['title'])
  })
  it('多個關鍵字要全部符合', () => {
    expect(slugs('javascript 閉包')).toEqual(['title'])
    expect(slugs('docker 閉包')).toEqual([])
  })
  it('空字串沒有結果', () => {
    expect(slugs('  ')).toEqual([])
  })
})

describe('toSearchText', () => {
  it('去掉圖片、連結網址、HTML 標籤與 Markdown 符號', () => {
    const text = toSearchText(
      '## 標題\n![替代](/a.png) [連結](https://x.y) <span class="e">紅字</span>\n```js\nconst a = 1\n```',
    )
    expect(text).toBe('標題 連結 紅字 const a = 1')
  })
})
