/** 每件作品自己的排版順序和特色互動。 */
import type { ComponentType } from 'react'
import Link from 'next/link'
import { Laptop, Phone } from '@/components/layout/Devices'
import BattleDemo from '../demos/BattleDemo'
import BezierDemo from '../demos/BezierDemo'
import FridgeDemo from '../demos/FridgeDemo'
import LiveDemo from '../demos/LiveDemo'
import OfficeDemo from '../demos/OfficeDemo'
import PatternHero from '../demos/PatternHero'
import QuizDemo from '../demos/QuizDemo'
import RaceDemo from '../demos/RaceDemo'
import PhotoCleanerDemo from '../demos/PhotoCleanerDemo'
import { Band, Facts, Features, FullShot, Headline, Intro, Shot, Story, WorkHero } from '../parts'
import type { Work } from '@/data/works'

type Page = ComponentType<{ work: Work }>

const PatternGo: Page = ({ work }) => (
  <>
    <PatternHero>
      <Intro work={work} />
    </PatternHero>
    <Band className="!pt-10">
      <Facts work={work} />
    </Band>
    <Band>
      <Headline thin="等 8 秒，" bold="還是不到 1 秒？" className="mb-8" />
      <RaceDemo />
      <p className="mt-10 max-w-[30em]">{work.story?.result}</p>
    </Band>
    <section className="py-14 md:py-24">
      <Headline thin="每一條線背後，" bold="都是數學。" className="wrap mb-6" />
      <BezierDemo />
      <div className="wrap mt-10 grid gap-6 md:grid-cols-2 md:gap-16">
        <p>
          衣服的袖圈、領口和腰線，都是貝茲曲線。四個點決定一條線：在點和點之間反覆取同樣的比例，最後剩下的那一點就是筆尖。
        </p>
        <p>
          向量編輯、圖層、縮放、對齊和即時渲染，都是這樣一條一條公式堆出來的。我用 fabric.js 和
          Canvas，把它們變成設計師順手的工具。
        </p>
      </div>
    </section>
    <FullShot work={work} />
    <Band>
      <Features work={work} />
    </Band>
    <Band>
      <Story work={work} parts={['problem', 'approach']} />
    </Band>
    <section className="bg-work text-on py-20 md:py-28">
      <div className="wrap">
        <Headline thin="這是我" bold="成長最多的專案。" />
        {/* 第一句就是上面的大標，不重複。 */}
        <p className="mt-6 max-w-[31em]">
          {work.story?.gain?.replace('這是我成長最多的專案。', '')}
        </p>
      </div>
    </section>
  </>
)

const Swise: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <Headline thin="走近，" bold="就能說話。" className="mb-10" />
      <OfficeDemo />
    </Band>
    <Band>
      <Story work={work} parts={['problem', 'approach', 'result']} />
    </Band>
    <section className="services-band">
      <figure className="wrap">
        <Laptop
          work={work}
          natural
          sizes="(min-width: 1024px) 900px, 90vw"
          className="mx-auto max-w-[960px]"
        />
        <figcaption className="text-soft mt-4 text-center text-[14px]">實際的產品畫面</figcaption>
      </figure>
    </section>
    <Band className="grid gap-12 md:grid-cols-[7fr_4fr] md:gap-20">
      <Features work={work} />
      <Facts work={work} side />
    </Band>
  </>
)

const Jundoupai: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <p className="ml-auto max-w-[28em] text-[clamp(19px,1.8vw,23px)] leading-[1.9]">
        {work.story?.problem}
      </p>
    </Band>
    <Band>
      <Headline thin="它會記住" bold="你怎麼出兵。" className="mb-10" />
      <BattleDemo />
    </Band>
    <Band>
      <Story work={work} parts={['approach']} />
    </Band>
    <Band className="grid gap-12 lg:grid-cols-[4fr_8fr] lg:items-start">
      <Facts work={work} side />
      <Features work={work} />
    </Band>
    <FullShot work={work} />
  </>
)

const Homary: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <Headline thin="冰箱裡有什麼，" bold="就煮什麼。" className="mb-6" />
      <FridgeDemo />
    </Band>
    <section className="services-band">
      <figure className="wrap">
        <div className="mx-auto grid max-w-[860px] grid-cols-2 gap-6 md:grid-cols-4">
          {[0, 1, 2, 3].map((screen) => (
            <Phone
              key={screen}
              work={work}
              screen={screen}
              className={`mx-auto w-full max-w-[180px] self-start ${screen % 2 ? 'md:mt-12' : ''}`}
            />
          ))}
        </div>
        <figcaption className="text-soft mt-4 text-center text-[14px]">實際的產品畫面</figcaption>
      </figure>
    </section>
    <Band>
      <Features work={work} />
    </Band>
    <Band>
      <Facts work={work} />
    </Band>
    <Band>
      <Story work={work} parts={['problem', 'approach']} />
    </Band>
  </>
)

const Kaumaru: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <Headline thin="邊看直播，" bold="邊買東西。" className="mb-10" />
      <div className="grid gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <div className="space-y-12">
          <Features work={work} />
          <Facts work={work} side />
        </div>
        <LiveDemo />
      </div>
    </Band>
    <Band>
      <Story work={work} parts={['problem', 'approach', 'result']} />
    </Band>
    <Band>
      <Shot work={work} className="mx-auto" />
    </Band>
  </>
)

const Liangshishu: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <Facts work={work} />
    </Band>
    <Band>
      <p className="ml-auto max-w-[28em] text-[clamp(19px,1.8vw,23px)] leading-[1.9]">
        {work.about}
      </p>
    </Band>
    <Band>
      <Headline thin="作答花了多久，" bold="老師看得到。" className="mb-10" />
      <QuizDemo />
    </Band>
    <FullShot work={work} />
    <Band>
      <Features work={work} />
    </Band>
  </>
)

const PhotoCleaner: Page = ({ work }) => (
  <>
    <WorkHero work={work} />
    <Band>
      <Facts work={work} />
    </Band>
    <Band>
      <Headline thin="相似的照片，" bold="先放一起。" className="mb-8" />
      <PhotoCleanerDemo />
    </Band>
    <Band className="grid gap-10 lg:grid-cols-2">
      <Features work={work} />
      <div>
        <h2 className="text-[22px] font-black">相似和模糊，怎麼判斷？</h2>
        <p className="mt-3 max-w-[30em]">
          從縮圖的感知雜湊，到邊緣變化的分數，整理成一篇可以跟著實作的文章。
        </p>
        <Link
          href="/articles/photo-similarity-and-blur"
          className="text-work mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          閱讀相似度與模糊判斷的實作
        </Link>
      </div>
    </Band>
    <Band>
      <Shot work={work} caption={false} />
      <p className="text-soft mt-3 text-[14px]">App Store 公開產品畫面，搭配糰糰的原始吉祥物素材。</p>
    </Band>
    <Band>
      <Story work={work} parts={['problem', 'approach']} />
    </Band>
  </>
)

export const WORK_PAGES: Record<string, Page> = {
  'photo-cleaner': PhotoCleaner,
  'pattern-go': PatternGo,
  swise: Swise,
  jundoupai: Jundoupai,
  homary: Homary,
  kaumaru: Kaumaru,
  liangshishu: Liangshishu,
}
