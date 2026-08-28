import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useSettings } from '@/context/SettingsProvider'

interface LogoProps {
  tone?: 'light' | 'dark'
  className?: string
  compact?: boolean
}

/** The wordmark. Uses the logo URL from Settings when one has been configured. */
export function Logo({ tone = 'dark', className, compact = false }: LogoProps) {
  const { settings } = useSettings()
  const light = tone === 'light'

  return (
    <Link to="/" className={cn('group flex items-center gap-3', className)} aria-label={settings.companyName}>
      {settings.logoUrl ? (
        <img src={settings.logoUrl} alt={settings.companyName} className="h-8 w-auto object-contain" />
      ) : (
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-sm transition-colors duration-500',
            light
              ? 'border-white/35 text-ivory-50 group-hover:border-bronze-300 group-hover:text-bronze-300'
              : 'border-charcoal-900/20 text-charcoal-900 group-hover:border-bronze-400 group-hover:text-bronze-500',
          )}
        >
          PA
        </span>
      )}
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[13px] uppercase tracking-[0.2em] transition-colors duration-500',
              light ? 'text-ivory-50' : 'text-charcoal-900',
            )}
          >
            Property Agency
          </span>
          <span
            className={cn(
              'mt-0.5 text-[9px] uppercase tracking-widest2',
              light ? 'text-bronze-300' : 'text-bronze-500',
            )}
          >
            &amp; Management
          </span>
        </span>
      ) : null}
    </Link>
  )
}
