import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const dir = path.resolve(import.meta.dirname, '../content/articles')
const files = readdirSync(dir).filter((file) => file.endsWith('.md'))
const slugs = new Set(files.map((file) => file.replace(/\.md$/, '')))

describe('文章裡的站內連結', () => {
  it.each(files)('%s 直接連到新網址，不靠轉址', (file) => {
    const body = readFileSync(path.join(dir, file), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '')
    const old = body.match(/(?:\]\(|(?:href|src)=")(?:https?:\/\/(?:www\.)?haolit\.net)?\/(?:blogs|tag|categories|timeline)\b[^)"]*/g)
    expect(old ?? []).toEqual([])
    const missing = [...body.matchAll(/\]\((?:https?:\/\/(?:www\.)?haolit\.net)?\/articles\/([\w-]+)/g)]
      .map((match) => match[1])
      .filter((slug) => !slugs.has(slug))
    expect(missing).toEqual([])
  })
})
