import { describe, expect, it } from 'vitest'
import type { Article } from '@/lib/articles'
import { relatedArticles } from '@/lib/related'

const a = (slug: string, topic: Article['topic'], tags: string[], date: string) =>
  ({ slug, topic, tags, date }) as Article

const current = a('current', '前端', ['react', 'javascript'], '2022-01-01')
const all = [
  current,
  a('same-topic', '前端', ['css'], '2022-02-01'),
  a('two-tags', '前端', ['react', 'javascript'], '2019-01-01'),
  a('one-tag', '前端', ['react'], '2019-01-01'),
  a('unrelated', '後端', ['docker'], '2022-01-02'),
]

describe('relatedArticles', () => {
  it('共同標籤多的優先，其次同主題；不含自己與完全無關的', () => {
    expect(relatedArticles(current, all, 5).map((x) => x.slug)).toEqual([
      'two-tags',
      'one-tag',
      'same-topic',
    ])
  })
})
