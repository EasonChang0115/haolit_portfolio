import Link from 'next/link'
import type { ComponentProps } from 'react'

export type ButtonVariant = 'primary' | 'secondary'

const base =
  'type-ui inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-6 py-3 font-medium transition-[border-color,filter] duration-150'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on hover:brightness-110 active:brightness-95',
  secondary: 'border border-line text-ink hover:border-ink',
}

/** 需要原生 <button> 時用這個拿樣式。 */
export const buttonClass = (variant: ButtonVariant = 'primary', className = '') =>
  `${base} ${variants[variant]} ${className}`.trim()

export function ButtonLink({
  variant = 'primary',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />
}
