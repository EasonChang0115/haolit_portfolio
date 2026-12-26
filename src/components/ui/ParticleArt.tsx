import type { CSSProperties } from 'react'

/** public/images/art/ 裡的粒子靜態圖。純裝飾，名稱由旁邊的文字提供。 */
export default function ParticleArt({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`particle-art ${className}`}
      style={{ '--art': `url(/images/art/${name}.svg)` } as CSSProperties}
    />
  )
}
