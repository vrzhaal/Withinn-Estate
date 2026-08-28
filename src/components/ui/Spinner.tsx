import { cn } from '@/lib/cn'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        'inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent',
        className,
      )}
    />
  )
}

/** Consistent loading state (§34). */
export function LoadingBlock({ className, label }: { className?: string; label?: string }) {
  const { t } = useLanguage()
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-24 text-charcoal-400', className)}>
      <Spinner className="h-6 w-6 text-bronze-400" />
      <span className="text-[11px] uppercase tracking-widest2">{label ?? t('common.loading')}</span>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-charcoal-900/6', className)} />
}
