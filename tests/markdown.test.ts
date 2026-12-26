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

describe('標題層級與圖片', () => {
  it('內文標題從 h2 開始，不跳級，錨點不變', async () => {
    const { html, toc } = await renderMarkdown('#### A\n\n###### B\n\n## C\n\n##### D')
    expect(html.match(/<h\d/g)).toEqual(['<h2', '<h3', '<h2', '<h3'])
    expect(html).toContain('<h2 id="a">')
    expect(toc.map((t) => t.text)).toEqual(['A', 'B', 'C', 'D'])
  })

  it('站內圖片帶寬高，第一張以外延遲載入', async () => {
    const { html } = await renderMarkdown(
      '![一](/images/posts/jsdoc/01.png)\n\n![二](/images/posts/jsdoc/03.png)',
    )
    const images = html.match(/<img[^>]*>/g)!
    for (const image of images) expect(image).toMatch(/width="\d+" height="\d+"/)
    expect(images[0]).not.toContain('loading="lazy"')
    expect(images[1]).toContain('loading="lazy"')
  })
})
