import Image from 'next/image'
import Link from 'next/link'
import ParticleArt from '@/components/ui/ParticleArt'
import { shortName, type Work } from '@/data/works'

/** 原圖太小、放滿會糊的作品，改用粒子圖。 */
const MIN_WIDTH = 900

/** 圖框比原圖窄，指定要保留哪一側。 */
const FOCUS: Record<string, string> = { 'pattern-go': '30% 50%', swise: '80% 50%' }

/** 貼邊的滿版作品牆，名稱壓在圖上。 */
export default function ShotWall({ works }: { works: Work[] }) {
  return (
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
      {works.map((work) => (
        <li key={work.slug} data-work={work.slug}>
          <Link href={`/projects/${work.slug}`} className="shot-tile group">
            {work.cover.width >= MIN_WIDTH ? (
              <Image
                src={work.cover.src}
                alt={work.cover.alt}
                fill
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                style={{ objectPosition: FOCUS[work.slug] }}
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]"
              />
            ) : (
              <ParticleArt name={work.slug} className="absolute inset-x-8 top-6 bottom-24" />
            )}
            <span className="shot-text">
              <b className="block text-[24px]">{shortName(work)}</b>
              <span className="block text-[14px]">{work.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
