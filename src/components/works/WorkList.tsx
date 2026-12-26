import Link from 'next/link'
import ParticleArt from '@/components/ui/ParticleArt'
import type { Work } from '@/data/works'

/** 桌機左右兩欄的圖框高度（定案設計稿的數值），手機一律 342×300。 */
const FRAME = [
  'md:aspect-[712/500]',
  'md:aspect-[464/560]',
  'md:aspect-[712/460]',
  'md:aspect-[464/420]',
  'md:aspect-[712/500]',
  'md:aspect-[464/480]',
]

export function WorkFrame({
  slug,
  className = '',
  artClass = 'h-[64%] w-[70%]',
}: {
  slug: string
  className?: string
  artClass?: string
}) {
  return (
    <div
      className={`bg-tint flex items-center justify-center overflow-hidden rounded-[20px] ${className}`}
    >
      <ParticleArt
        name={slug}
        className={`${artClass} motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]`}
      />
    </div>
  )
}

export function WorkCaption({
  work,
  heading: Heading,
}: {
  work: Work
  heading: 'h2' | 'h3'
}) {
  return (
    <div className="pt-3">
      <Heading className="type-title">
        <Link
          href={`/projects/${work.slug}`}
          className="group-hover:text-accent transition-colors duration-150 after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-[var(--accent)]"
        >
          {work.name}
        </Link>
      </Heading>
      <p className="type-ui text-soft mt-1">{work.summary}</p>
      <p className="type-meta text-soft mt-1">{work.stack}</p>
    </div>
  )
}

/**
 * 兩欄錯落排列。用 float 讓原始碼順序就是閱讀順序：
 * 手機由上到下，桌機左右交錯，鍵盤焦點不會跳來跳去。
 */
export default function WorkList({
  works,
  heading = 'h2',
  mobileLimit,
}: {
  works: Work[]
  heading?: 'h2' | 'h3'
  /** 手機只顯示前幾件。 */
  mobileLimit?: number
}) {
  return (
    <ul className="flow-root">
      {works.map((work, i) => (
        <li
          key={work.slug}
          className={[
            'group relative mb-11 md:mb-22 md:last:mb-0',
            mobileLimit && i >= mobileLimit ? 'max-md:hidden' : '',
            mobileLimit === i + 1 || i === works.length - 1 ? 'max-md:mb-0' : '',
            i % 2 === 0
              ? 'md:float-left md:clear-left md:w-[calc((100%-var(--col-gap))*712/1176)]'
              : 'md:float-right md:clear-right md:w-[calc((100%-var(--col-gap))*464/1176)]',
            i === 1 ? 'md:mt-38' : '',
          ].join(' ')}
          style={{ '--col-gap': 'clamp(24px, 5vw, 72px)' } as React.CSSProperties}
        >
          <WorkFrame slug={work.slug} className={`aspect-[342/300] ${FRAME[i % FRAME.length]}`} />
          <WorkCaption work={work} heading={heading} />
        </li>
      ))}
    </ul>
  )
}
