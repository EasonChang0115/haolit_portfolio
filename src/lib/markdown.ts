import { readFileSync } from 'node:fs'
import path from 'node:path'
import rehypeShikiFromHighlighter from '@shikijs/rehype/core'
import { transformerMetaHighlight } from '@shikijs/transformers'
import type { Element, Root as HastRoot } from 'hast'
import { toString } from 'hast-util-to-string'
import { imageSize } from 'image-size'
import type { Root as MdastRoot } from 'mdast'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkDirective from 'remark-directive'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { bundledLanguages, createHighlighter } from 'shiki'
import { unified } from 'unified'
import { SKIP, visit } from 'unist-util-visit'

export interface TocItem {
  id: string
  text: string
  depth: 2 | 3
}

const CALLOUT_TITLES: Record<string, string> = { tip: '提示', warning: '注意', info: '補充' }

/** `:::tip` 轉成提示框；不是提示框的指令（例如內文的 `a:hover`）還原成原本的文字。 */
function remarkCallouts() {
  return (tree: MdastRoot, file: { value: unknown }) => {
    const source = String(file.value)
    visit(tree, (node, index, parent) => {
      if (
        node.type !== 'containerDirective' &&
        node.type !== 'leafDirective' &&
        node.type !== 'textDirective'
      )
        return
      if (node.type === 'containerDirective' && node.name in CALLOUT_TITLES) {
        node.data = {
          hName: 'aside',
          hProperties: { className: ['callout', `callout-${node.name}`] },
        }
        node.children.unshift({
          type: 'paragraph',
          data: { hProperties: { className: ['callout-title'] } },
          children: [{ type: 'text', value: CALLOUT_TITLES[node.name] }],
        })
        return
      }
      const { start, end } = node.position!
      const text = { type: 'text' as const, value: source.slice(start.offset, end.offset) }
      parent!.children[index!] =
        node.type === 'textDirective' ? text : { type: 'paragraph', children: [text] }
      return SKIP
    })
  }
}

/** rehype-raw 會丟掉節點的 data，行標記（```js {2}）要先存成屬性。 */
function remarkKeepCodeMeta() {
  return (tree: MdastRoot) => {
    visit(tree, 'code', (node) => {
      if (node.meta) node.data = { hProperties: { metastring: node.meta } }
    })
  }
}

/** 原文常從 ### 或 #### 起跳；頁面只有一個 h1，內文依巢狀關係重排成 h2 起、不跳級。 */
function rehypeHeadingLevels() {
  return (tree: HastRoot) => {
    const stack: number[] = []
    visit(tree, 'element', (node: Element) => {
      const match = /^h([1-6])$/.exec(node.tagName)
      if (!match) return
      const depth = Number(match[1])
      while (stack.length && stack[stack.length - 1] >= depth) stack.pop()
      stack.push(depth)
      node.tagName = `h${Math.min(stack.length + 1, 6)}`
    })
  }
}

/** 站內圖片補上寬高，避免載入時版面跳動。 */
function localImageSize(src: unknown) {
  if (typeof src !== 'string' || !src.startsWith('/')) return {}
  const { width, height } = imageSize(readFileSync(path.join(process.cwd(), 'public', src)))
  return { width, height }
}

function rehypeEmbedsAndTables() {
  return (tree: HastRoot) => {
    let images = 0
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName === 'iframe') {
        node.properties.loading = 'lazy'
        node.properties.title ||= '內嵌範例'
      }
      if (node.tagName === 'img') {
        Object.assign(node.properties, localImageSize(node.properties.src), { decoding: 'async' })
        if (images++ > 0) node.properties.loading = 'lazy'
      }
      if (node.tagName === 'table') {
        parent!.children[index!] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'] },
          children: [node],
        }
        return SKIP
      }
    })
  }
}

function rehypeToc(toc: TocItem[]) {
  return () => (tree: HastRoot) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'h2' || node.tagName === 'h3') {
        toc.push({
          id: String(node.properties.id),
          text: toString(node).trim(),
          depth: node.tagName === 'h2' ? 2 : 3,
        })
      }
    })
  }
}

const LANGUAGES = [
  'css',
  'dockerfile',
  'html',
  'javascript',
  'json',
  'jsx',
  'shellscript',
  'typescript',
  'tsx',
  'xml',
].filter((lang) => lang in bundledLanguages)

let highlighterPromise: ReturnType<typeof createHighlighter> | undefined

export async function renderMarkdown(markdown: string): Promise<{ html: string; toc: TocItem[] }> {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light-high-contrast', 'github-dark-high-contrast'],
    langs: LANGUAGES,
  })
  const toc: TocItem[] = []
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(remarkCallouts)
    .use(remarkKeepCodeMeta)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeHeadingLevels)
    .use(rehypeToc(toc))
    .use(rehypeEmbedsAndTables)
    .use(rehypeShikiFromHighlighter, await highlighterPromise, {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: false,
      transformers: [transformerMetaHighlight()],
      fallbackLanguage: 'text',
      defaultLanguage: 'text',
    })
    .use(rehypeStringify)
    .process(markdown)
  return { html: String(file), toc }
}
