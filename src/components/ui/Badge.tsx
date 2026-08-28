import { cn } from '@/lib/cn'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import type { InquiryStatus, PropertyStatus } from '@/types/property'

const PROPERTY_STYLES: Record<PropertyStatus, string> = {
  draft: 'bg-charcoal-100 text-charcoal-600 ring-charcoal-900/10',
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  featured: 'bg-bronze-100 text-bronze-600 ring-bronze-400/40',
  sold: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  rented: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  archived: 'bg-charcoal-50 text-charcoal-400 ring-charcoal-900/10',
}

const INQUIRY_STYLES: Record<InquiryStatus, string> = {
  new: 'bg-bronze-100 text-bronze-600 ring-bronze-400/40',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'follow-up': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  closed: 'bg-charcoal-100 text-charcoal-600 ring-charcoal-900/10',
}

const BASE =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ring-1 ring-inset'

/** Visual status badges required by §20. */
export function StatusBadge({ status, className }: { status: PropertyStatus; className?: string }) {
  const { t } = useLanguage()
  return <span className={cn(BASE, PROPERTY_STYLES[status], className)}>{t(`statusLabels.${status}`)}</span>
}

export function InquiryStatusBadge({ status, className }: { status: InquiryStatus; className?: string }) {
  const { t } = useLanguage()
  return (
    <span className={cn(BASE, INQUIRY_STYLES[status], className)}>
      {t(`admin.inquiries.statusOptions.${status}`)}
    </span>
  )
}

export function Pill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-charcoal-900/50 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-ivory-50 backdrop-blur-md',
        className,
      )}
    >
      {children}
    </span>
  )
}
