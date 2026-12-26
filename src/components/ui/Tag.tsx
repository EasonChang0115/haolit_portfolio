import Link from 'next/link'
import type { ComponentProps } from 'react'

const base =
  'type-ui inline-flex min-h-[42px] items-center justify-center rounded-full border px-4 transition-colors duration-150'

/** 膠囊形標籤；`selected` 是目前所在的主題或標籤。 */
export const tagClass = (selected = false, className = '') =>
  `${base} ${selected ? 'border-ink bg-ink text-paper' : 'border-line text-ink hover:border-ink'} ${className}`.trim()

export function TagLink({
  selected,
  className,
  ...props
}: ComponentProps<typeof Link> & { selected?: boolean }) {
  return (
    <Link
      className={tagClass(selected, className)}
      aria-current={selected ? 'page' : undefined}
      {...props}
    />
  )
}
