import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  body?: string
  action?: ReactNode
  className?: string
  tone?: 'light' | 'dark'
}

/** One component for every empty / error / not-found surface (§34). */
export function EmptyState({ icon, title, body, action, className, tone = 'light' }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-20 text-center',
        tone === 'light' ? 'border-charcoal-900/12 bg-ivory-50/60' : 'border-white/12 bg-white/5',
        className,
      )}
    >
      {icon ? (
        <div
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-full',
            tone === 'light' ? 'bg-bronze-100 text-bronze-500' : 'bg-white/10 text-bronze-300',
          )}
        >
          {icon}
        </div>
      ) : null}
      <h3 className={cn('heading-md', tone === 'dark' && 'text-ivory-50')}>{title}</h3>
      {body ? (
        <p className={cn('max-w-md text-sm leading-relaxed', tone === 'light' ? 'text-charcoal-400' : 'text-ivory-200/70')}>
          {body}
        </p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
