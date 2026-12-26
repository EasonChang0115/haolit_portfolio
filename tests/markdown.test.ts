import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '@/lib/markdown'

describe('renderMarkdown', () => {
  it('把 :::tip／:::warning 轉成提示框', async () => {
    const { html } = await renderMarkdown(':::tip\n記得\n:::\n\n:::warning\n小心\n:::')
    expect(html).toContain('<aside class="callout callout-tip"><p class="callout-title">提示</p>')
    expect(html).toContain('callout-warning')
    expect(html).not.toContain(':::')
  })

  it('一般文字裡的冒號不會被當成指令吃掉', async () => {
    const { html } = await renderMarkdown('比例是 16:9，偽類 a:hover')
    expect(html).toContain('16:9')
    expect(html).toContain('a:hover')
  })

  it('產生標題錨點與目錄（h2、h3）', async () => {
    const { html, toc } = await renderMarkdown('## Closures 閉包\n\n### 子標題 `x`\n\n#### 不進目錄')
    expect(html).toContain('id="closures-閉包"')
    expect(toc).toEqual([
      { id: 'closures-閉包', text: 'Closures 閉包', depth: 2 },
      { id: '子標題-x', text: '子標題 x', depth: 3 },
    ])
  })

  it('程式碼上色，並支援行標記', async () => {
    const { html } = await renderMarkdown('```js {2}\nconst a = 1\nconst b = 2\n```')
    expect(html).toContain('--shiki-dark')
    expect(html.match(/class="line highlighted"/g)).toHaveLength(1)
  })

  it('不認得的語言照原樣顯示，不讓建置失敗', async () => {
    const { html } = await renderMarkdown('```nope\nhello\n```')
    expect(html).toContain('hello')
  })

  it('內嵌框架延遲載入並有標題', async () => {
    const { html } = await renderMarkdown('<iframe src="https://example.com/x"></iframe>')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('title="內嵌範例"')
  })

  it('表格包一層可水平捲動的容器', async () => {
    const { html } = await renderMarkdown('|a|b|\n|-|-|\n|1|2|')
    expect(html).toMatch(/<div class="table-scroll"><table>/)
  })
})
