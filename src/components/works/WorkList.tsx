import Image from 'next/image'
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

/**
 * 作品圖框。有截圖就完整放進框裡（不裁切、不超過原圖寬度），沒有才用粒子圖。
 * `className` 決定框的大小，`fluid` 給手機上讓框跟著截圖高度走。
 */
export function WorkFrame({
  work,
  className = '',
  artClass = 'h-[64%] w-[70%]',
  sizes,
  preload = false,
  fillHeight = false,
}: {
  work: Work
  className?: string
  artClass?: string
  /** 截圖在版面上的實際寬度。 */
  sizes: string
  preload?: boolean
  /** 桌機的框高度固定且比截圖矮時，讓截圖照框的高度縮，圓角才會留在圖上。 */
  fillHeight?: boolean
}) {
  const motion =
    'motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]'
  return (
    <div
      className={`bg-tint flex items-center justify-center overflow-hidden rounded-[20px] ${className}`}
    >
      {work.cover ? (
        <Image
          src={work.cover.src}
          width={work.cover.width}
          height={work.cover.height}
          alt={work.cover.alt}
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? 'high' : undefined}
          className={`h-auto max-h-full w-full rounded-lg object-contain ${fillHeight ? 'md:h-full md:w-auto md:max-w-full' : ''} ${motion}`}
          style={{
            maxWidth: work.cover.maxWidth ?? work.cover.width,
            // 高度上限跟著寬度上限等比換算，元素才不會比圖高。
            maxHeight: fillHeight
              ? ((work.cover.maxWidth ?? work.cover.width) * work.cover.height) / work.cover.width
              : undefined,
          }}
        />
      ) : (
        <ParticleArt name={work.slug} className={`${artClass} ${motion}`} />
      )}
    </div>
  )
}

export function WorkCaption({ work, heading: Heading }: { work: Work; heading: 'h2' | 'h3' }) {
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
  featured = false,
}: {
  works: Work[]
  heading?: 'h2' | 'h3'
  /** 手機只顯示前幾件。 */
  mobileLimit?: number
  /** 第一件是代表作，佔一整列；其餘照兩欄排。 */
  featured?: boolean
}) {
  return (
    <ul className="flow-root">
      {works.map((work, i) => {
        const wide = featured && i === 0
        // 兩欄排列的序號，代表作不算在內。
        const n = featured ? i - 1 : i
        return (
          <li
            key={work.slug}
            className={[
              'group relative mb-11 md:mb-22 md:last:mb-0',
              mobileLimit && i >= mobileLimit ? 'max-md:hidden' : '',
              mobileLimit === i + 1 || i === works.length - 1 ? 'max-md:mb-0' : '',
              wide
                ? ''
                : n % 2 === 0
                  ? 'md:float-left md:clear-left md:w-[calc((100%-var(--col-gap))*712/1176)]'
                  : 'md:float-right md:clear-right md:w-[calc((100%-var(--col-gap))*464/1176)]',
              !wide && n === 1 ? 'md:mt-38' : '',
            ].join(' ')}
            style={{ '--col-gap': 'clamp(24px, 5vw, 72px)' } as React.CSSProperties}
          >
            <WorkFrame
              work={work}
              className={`aspect-[342/300] p-4 md:p-6 ${wide ? 'md:aspect-[1248/640]' : FRAME[n % FRAME.length]}`}
              sizes={
                wide
                  ? '(min-width: 1440px) 1200px, 100vw'
                  : '(min-width: 1440px) 712px, (min-width: 768px) 55vw, 100vw'
              }
            />
            <WorkCaption work={work} heading={heading} />
          </li>
        )
      })}
    </ul>
  )
}
