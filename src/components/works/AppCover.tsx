import Image from 'next/image'
import type { AppCoverImages } from '@/data/works'

/** 原始品牌素材和商店公開圖片以版面並排，保留原圖的文字與完整畫面。 */
export default function AppCover({ images, preload = false }: { images: AppCoverImages; preload?: boolean }) {
  return (
    <div className="grid w-full grid-cols-[0.95fr_1fr_1fr] items-center gap-2 bg-[#fff8f1] p-3 md:gap-5 md:p-8">
      <div className="flex min-w-0 flex-col items-center text-center text-[#3d2c29]">
        <Image
          {...images.mascot}
          alt={images.mascot.alt}
          sizes="(min-width: 768px) 22vw, 30vw"
          className="h-auto w-full"
          preload={preload}
        />
        <p className="mt-2 text-[clamp(14px,2.8vw,38px)] font-bold">{images.title}</p>
        <p className="mt-1 text-[clamp(10px,1.5vw,20px)]">{images.subtitle}</p>
      </div>
      {images.screens.map((screen) => (
        <Image
          key={screen.src}
          {...screen}
          alt={screen.alt}
          sizes="(min-width: 768px) 22vw, 30vw"
          className="h-auto w-full rounded-md"
          preload={preload}
        />
      ))}
    </div>
  )
}
