'use client'

import { motion, useMotionValue } from 'framer-motion'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'

const FramerImage = motion(Image)

interface MovingImgProps {
  title: string
  img: StaticImageData
  link: string
}

const MovingImg = ({ title, img, link }: MovingImgProps) => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const imgRef = useRef<HTMLImageElement>(null)

  function handleMouse(event: React.MouseEvent<HTMLAnchorElement>) {
    if (imgRef.current) {
      imgRef.current.style.display = 'inline-block'
    }
    x.set(event.pageX)
    y.set(-10)
  }

  function handleMouseLeave(_event: React.MouseEvent<HTMLAnchorElement>) {
    if (imgRef.current) {
      imgRef.current.style.display = 'none'
    }
    x.set(0)
    y.set(0)
  }

  return (
    <>
      <Link
        href={link}
        target="_blank"
        className="relative"
        onMouseMove={handleMouse}
        onMouseLeave={handleMouseLeave}
      >
        <h2 className="dark:text-light xs:text-base text-xl font-semibold capitalize hover:underline md:text-lg">
          {title}
        </h2>
        <FramerImage
          unoptimized
          src={img}
          ref={imgRef}
          alt={title}
          className="absolute z-10 hidden h-auto w-96 rounded-lg md:hidden!"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1, transition: { duration: 0.2 } }}
          style={{ x, y }}
          sizes="(max-width: 768px) 60vw,
              (max-width: 1200px) 40vw,
              33vw"
        />
      </Link>
    </>
  )
}

interface ArticleProps {
  img: StaticImageData
  title: string
  date: string
  link: string
}

export const Article = ({ img, title, date, link }: ArticleProps) => {
  return (
    <motion.li
      initial={{ y: 200 }}
      whileInView={{ y: 0, transition: { duration: 0.5, ease: 'easeInOut' } }}
      viewport={{ once: true }}
      className="bg-light text-dark border-dark dark:bg-dark dark:border-light relative my-2 flex w-full items-center justify-between rounded-xl border border-r-4 border-b-4 border-solid p-4 py-6 first:mt-0 sm:flex-col"
    >
      <MovingImg img={img} title={title} link={link} />
      <span className="text-primary dark:text-primaryDark xs:text-sm min-w-max pl-4 font-semibold sm:self-start sm:pl-0">
        {date}
      </span>
    </motion.li>
  )
}

interface FeaturedArticleProps {
  img: StaticImageData
  title: string
  time: string
  summary: string
  link: string
}

export const FeaturedArticle = ({ img, title, time, summary, link }: FeaturedArticleProps) => {
  return (
    <li className="bg-light border-dark dark:bg-dark dark:border-light relative col-span-1 w-full rounded-2xl border border-solid p-4">
      <div className="bg-dark absolute top-0 -right-3 -z-10 h-[103%] w-[102%] rounded-4xl rounded-br-3xl" />
      <Link href={link} target="_blank" className="inline-block w-full overflow-hidden rounded-lg">
        <FramerImage
          src={img}
          alt={title}
          className="h-auto w-full"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
          sizes="100vw"
          priority
        />
      </Link>

      <Link href={link} target="_blank">
        <h2 className="xs:text-lg my-2 mt-4 text-2xl font-bold capitalize hover:underline">
          {title}
        </h2>
      </Link>
      <p className="mb-2 text-sm">{summary}</p>
      <span className="text-primary dark:text-primaryDark font-semibold">{time}</span>
    </li>
  )
}
