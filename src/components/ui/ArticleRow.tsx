import Link from 'next/link'
import type { ReactNode } from 'react'
import { formatDate } from '@/lib/format'

/** 文章列的清單容器。 */
export function ArticleList({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <ul className={className}>{children}</ul>
}

interface ArticleRowProps {
  href: string
  title: ReactNode
  /** 省略就只顯示標題和日期（例如「接著看」）。 */
  summary?: ReactNode
  /** ISO 日期。 */
  date: string
  topic: string
  /** 依頁面的標題層級調整。 */
  heading?: 'h2' | 'h3'
}

export function ArticleRow({
  href,
  title,
  summary,
  date,
  topic,
  heading: Heading = 'h3',
}: ArticleRowProps) {
  return (
    <li className="group border-line relative grid gap-x-8 gap-y-2 border-t py-7 md:grid-cols-[190px_minmax(0,1fr)]">
      {/* 大日期只是裝飾，完整日期在下面那行。 */}
      <span aria-hidden="true" className="text-soft text-[26px] leading-none md:text-[32px]">
        {date.slice(5, 10).replace('-', '.')}
      </span>
      <div className="max-w-[44em]">
        <Heading className="text-[clamp(20px,1.9vw,24px)] leading-[1.45] font-bold tracking-[-0.01em]">
          {/* after 把整列變成可點的範圍，連結文字仍然只有標題。 */}
          <Link
            href={href}
            className="group-hover:text-accent transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-[-3px] focus-visible:after:outline-[var(--accent)]"
          >
            {title}
          </Link>
        </Heading>
        {summary ? <p className="type-ui text-soft mt-2 line-clamp-2">{summary}</p> : null}
        <p className="type-meta text-soft mt-2">
          <time dateTime={date}>{formatDate(date)}</time>，{topic}
        </p>
      </div>
    </li>
  )
}
