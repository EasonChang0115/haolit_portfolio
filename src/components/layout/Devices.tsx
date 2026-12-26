/** 用 CSS 畫的筆電、平板、手機外框，裡面放真實的產品截圖。 */
import Image from 'next/image'
import type { Work } from '@/data/works'

function Screen({ work, sizes, position = 'center' }: { work: Work; sizes: string; position?: string }) {
  return (
    <Image
      src={work.cover.src}
      alt={work.cover.alt}
      fill
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: position }}
    />
  )
}

export const Laptop = ({
  work,
  natural = false,
  sizes,
  position,
  className = '',
}: {
  work: Work
  /** 螢幕用截圖本身的比例，不裁切。 */
  natural?: boolean
  sizes: string
  position?: string
  className?: string
}) => (
  <div className={`device-laptop ${className}`}>
    <div className="device-lid">
      <div
        className="relative aspect-[16/10] overflow-hidden"
        style={natural ? { aspectRatio: `${work.cover.width} / ${work.cover.height}` } : undefined}
      >
        <Screen work={work} sizes={sizes} position={position} />
      </div>
    </div>
    <div className="device-base" />
  </div>
)

export const Tablet = ({
  work,
  sizes,
  position,
  className = '',
}: {
  work: Work
  sizes: string
  position?: string
  className?: string
}) => (
  <div className={`device-tablet ${className}`}>
    <div className="relative aspect-[4/3] overflow-hidden rounded-[4px]">
      <Screen work={work} sizes={sizes} position={position} />
    </div>
  </div>
)

/** homary 的截圖是四個畫面並排（1000x528，每張寬 230、間距 250）；手機裡只放其中一張。 */
export function Phone({ work, screen = 0, className = '' }: { work: Work; screen?: number; className?: string }) {
  return (
    <div className={`device-phone ${className}`}>
      <div className="relative aspect-[230/528] overflow-hidden rounded-[10%/4.4%]">
        <Image
          src={work.cover.src}
          alt={screen ? '' : work.cover.alt}
          width={work.cover.width}
          height={work.cover.height}
          sizes="900px"
          className="max-w-none"
          style={{ width: '434.8%', marginLeft: `${(-(13 + 250 * screen) / 230) * 100}%` }}
        />
      </div>
    </div>
  )
}
