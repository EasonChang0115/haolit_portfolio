import Image from 'next/image'
import Link from 'next/link'
import ParticleArt from '@/components/ui/ParticleArt'
import { MIN_COVER_WIDTH, shortName, type Work } from '@/data/works'

/** 圖框比原圖窄，指定要保留哪一側。 */
const FOCUS: Record<string, string> = { 'pattern-go': '30% 50%', swise: '80% 50%' }

/** 貼邊的滿版作品牆，名稱壓在圖上。手機上面已經有清單和說明，這裡只放小圖和名稱。 */
export default function ShotWall({ works }: { works: Work[] }) {
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-3">
      {works.map((work) => (
        <li key={work.slug} data-work={work.slug}>
          <Link href={`/projects/${work.slug}`} className="shot-tile group">
            {work.cover.width >= MIN_COVER_WIDTH ? (
              <Image
                src={work.cover.src}
                alt={work.cover.alt}
                fill
                sizes="(min-width: 1024px) 34vw, 50vw"
                style={{ objectPosition: FOCUS[work.slug] }}
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]"
              />
            ) : (
              <ParticleArt name={work.slug} className="absolute inset-x-4 top-3 bottom-12 sm:inset-x-8 sm:top-6 sm:bottom-24" />
            )}
            <span className="shot-text">
              <b className="block text-[16px] sm:text-[24px]">{shortName(work)}</b>
              <span className="hidden text-[14px] sm:block">{work.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
