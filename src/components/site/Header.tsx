'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { MAIN_LINKS, MENU_PRIMARY, MENU_SECONDARY } from '@/lib/nav'
import { toggleTheme } from '@/lib/theme'
import { CloseIcon, MenuIcon, MoonIcon, SearchIcon } from './icons'

const iconButton =
  'text-ink hover:text-accent inline-flex size-11 cursor-pointer items-center justify-center rounded-full md:size-11'

const subscribeScroll = (notify: () => void) => {
  window.addEventListener('scroll', notify, { passive: true })
  return () => window.removeEventListener('scroll', notify)
}

/** 選單浮在頁面上；往下捲之後收成離邊緣一點距離的圓角列。 */
export default function Header() {
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 40,
    () => false,
  )
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // 換頁（含上一頁）就收起選單。
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const outside = document.querySelectorAll<HTMLElement>('main, [data-site-footer]')
    const root = document.documentElement
    const desktop = window.matchMedia('(min-width: 768px)')
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const onResize = () => desktop.matches && setOpen(false)

    // 選單開著時，背後的內容不能捲動也不能取得焦點。
    outside.forEach((element) => (element.inert = true))
    root.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    return () => {
      outside.forEach((element) => (element.inert = false))
      root.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
    }
  }, [open])

  const current = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ? ('page' as const) : undefined

  return (
    <header className="site-header" data-float={scrolled && !open}>
      <div className={open ? 'bg-paper fixed inset-x-0 top-0 z-50 flex h-dvh flex-col' : ''}>
        <div className="site-bar wrap [@media(scripting:none)]:h-auto [@media(scripting:none)]:flex-wrap [@media(scripting:none)]:py-4">
          <Link
            href="/"
            className="text-ink inline-flex min-h-11 items-center rounded-sm text-[26px] leading-tight tracking-[-0.02em]"
            onClick={() => setOpen(false)}
          >
            <span className="font-thin">HAO</span>
            <span className="ml-1.5 font-black">Lit</span>
          </Link>

          <div className="-mr-2 flex items-center md:-mr-2.5 md:gap-3 [@media(scripting:none)]:flex-wrap">
            <nav
              aria-label="主選單"
              className="mr-3 hidden items-center gap-9 md:flex [@media(scripting:none)]:flex [@media(scripting:none)]:gap-6 [@media(scripting:none)]:whitespace-nowrap"
            >
              {MAIN_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current(link.href)}
                  className="type-ui text-ink hover:text-accent rounded-sm py-2 font-light aria-[current=page]:font-black"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <Link href="/search" aria-label="搜尋文章" className={iconButton}>
              <SearchIcon />
            </Link>
            <button
              type="button"
              aria-label="切換深淺色"
              className={`${iconButton} [@media(scripting:none)]:hidden`}
              onClick={toggleTheme}
            >
              <MoonIcon />
            </button>
            <button
              ref={toggleRef}
              type="button"
              aria-label={open ? '關閉選單' : '打開選單'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={`${iconButton} md:hidden [@media(scripting:none)]:hidden`}
              onClick={() => setOpen(!open)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <nav
          id="mobile-menu"
          aria-label="選單"
          hidden={!open}
          className="wrap flex-1 overflow-y-auto overscroll-contain pt-2 pb-8"
        >
          <ul>
            {MENU_PRIMARY.map((link) => (
              <li key={link.href} className="border-line border-b">
                <Link
                  href={link.href}
                  aria-current={current(link.href)}
                  className="type-section text-ink aria-[current=page]:text-accent block py-3.5"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 grid grid-cols-2 gap-x-6">
            {MENU_SECONDARY.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={current(link.href)}
                  className="type-title text-ink aria-[current=page]:text-accent block py-3"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
