'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArticleList, ArticleRow } from '@/components/ui/ArticleRow'
import { type SearchEntry, searchArticles } from '@/lib/search'

export default function SearchForm() {
  const [query, setQuery] = useState(useSearchParams().get('q') ?? '')
  const [index, setIndex] = useState<SearchEntry[]>()
  const [failed, setFailed] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/search-index.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setIndex, () => setFailed(true))
  }, [])

  const update = (value: string) => {
    setQuery(value)
    window.history.replaceState(null, '', value ? `/search?q=${encodeURIComponent(value)}` : '/search')
  }

  const results = index ? searchArticles(index, query) : []

  return (
    <>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="border-ink focus-within:border-accent mt-10 flex items-center gap-3 border-b-2 md:mt-16"
      >
        <label htmlFor="q" className="sr-only">
          搜尋文章
        </label>
        <input
          ref={input}
          id="q"
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="輸入關鍵字"
          value={query}
          onChange={(e) => update(e.target.value)}
          className="min-h-[72px] w-full min-w-0 bg-transparent text-[clamp(24px,4vw,48px)] font-light outline-none"
        />
        {query ? (
          <button
            type="button"
            className="type-meta text-soft min-h-11 min-w-11 shrink-0 cursor-pointer"
            onClick={() => {
              update('')
              input.current?.focus()
            }}
          >
            清除
          </button>
        ) : null}
      </form>
      <p role="status" className="type-meta text-soft mt-6 md:mt-8">
        {failed
          ? '搜尋資料載入失敗，請重新整理再試一次。'
          : query.trim() && index
            ? results.length
              ? `找到 ${results.length} 篇文章`
              : '找不到符合的文章，換個關鍵字試試。'
            : ''}
      </p>
      {results.length ? (
        <ArticleList className="mt-6 md:mt-8">
          {results.map((a) => (
            <ArticleRow
              key={a.slug}
              href={`/articles/${a.slug}`}
              title={a.title}
              summary={a.summary}
              date={a.date}
              topic={a.topic}
              heading="h2"
            />
          ))}
        </ArticleList>
      ) : null}
    </>
  )
}
