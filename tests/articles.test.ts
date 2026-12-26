import { describe, expect, it } from 'vitest'
import { parseArticle } from '@/lib/articles'

const valid = `---
title: 標題
date: 2019-05-14
topic: 前端
tags: [javascript]
summary: 摘要
keyPoints: [內, 文]
legacyPath: /blogs/frontEnd/2019/20190514_1.html
---
內文
`

describe('parseArticle', () => {
  it('讀出 frontmatter 與內文', () => {
    expect(parseArticle('a-slug', valid)).toMatchObject({
      slug: 'a-slug',
      title: '標題',
      date: '2019-05-14',
      topic: '前端',
      tags: ['javascript'],
      body: '內文\n',
    })
  })

  it.each([
    ['缺標題', valid.replace('title: 標題\n', '')],
    ['主題不在清單', valid.replace('topic: 前端', 'topic: 雜項')],
    ['日期格式錯', valid.replace('2019-05-14', '2019/5/14')],
    ['沒有標籤', valid.replace('[javascript]', '[]')],
    ['舊網址格式錯', valid.replace('/blogs/frontEnd', '/x')],
    ['多出不認得的欄位', valid.replace('summary:', 'sumary: 1\nsummary:')],
  ])('%s 時丟出含檔名的錯誤', (_, source) => {
    expect(() => parseArticle('a-slug', source)).toThrow(/a-slug/)
  })
})
