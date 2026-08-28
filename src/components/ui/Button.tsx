import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { cursorProps } from '@/lib/cursor'

type Variant = 'primary' | 'outline' | 'ghost' | 'light' | 'whatsapp'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-charcoal-900 text-ivory-100 hover:bg-brown-800 border border-charcoal-900 hover:border-brown-800',
  outline:
    'border border-charcoal-900/25 text-charcoal-900 hover:border-charcoal-900 hover:bg-charcoal-900 hover:text-ivory-100',
  ghost: 'text-charcoal-900 hover:text-bronze-500 border border-transparent',
  light:
    'border border-white/35 text-ivory-50 hover:bg-ivory-50 hover:text-charcoal-900 hover:border-ivory-50 backdrop-blur-sm',
  whatsapp: 'bg-[#1FA855] text-white hover:bg-[#188F47] border border-transparent',
}

const SIZES: Record<Size, string> = {
  sm: 'px-4 py-2 text-[11px]',
  md: 'px-6 py-3 text-[11px]',
  lg: 'px-8 py-4 text-xs',
}

const BASE =
  'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium uppercase tracking-[0.18em] transition-all duration-500 ease-premium disabled:cursor-not-allowed disabled:opacity-50'

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
  icon?: ReactNode
}

export interface ButtonProps extends CommonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, children, icon, ...rest },
  ref,
) {
  return (
    <button ref={ref} className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...cursorProps('link')} {...rest}>
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        {icon}
      </span>
    </button>
  )
})

interface ButtonLinkProps extends CommonProps {
  to: string
  state?: unknown
  onClick?: () => void
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, icon, state, onClick }: ButtonLinkProps) {
  return (
    <Link
      to={to}
      state={state as never}
      onClick={onClick}
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...cursorProps('link')}
    >
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        {icon}
      </span>
    </Link>
  )
}

export function ButtonAnchor({
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
  icon,
  target = '_blank',
}: CommonProps & { href: string; target?: string }) {
  return (
    <a
      href={href}
      target={target}
      rel="noopener noreferrer"
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...cursorProps('link')}
    >
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        {icon}
      </span>
    </a>
  )
}
