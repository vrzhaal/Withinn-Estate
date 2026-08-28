import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Inbox, Mail, MessageSquare, Phone, Search } from 'lucide-react'
import { inquiryService } from '@/services/inquiries'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { formatDateTime } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { InquiryStatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { Inquiry, InquiryStatus } from '@/types/property'
import { cn } from '@/lib/cn'

const STATUSES: InquiryStatus[] = ['new', 'contacted', 'follow-up', 'closed']

export default function AdminInquiries() {
  const { t, locale } = useLanguage()
  const toast = useToast()
  const [items, setItems] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | ''>('')
  const [selected, setSelected] = useState<Inquiry | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    inquiryService
      .list()
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return items.filter((inquiry) => {
      if (statusFilter && inquiry.status !== statusFilter) return false
      if (!needle) return true
      return (
        inquiry.name.toLowerCase().includes(needle) ||
        inquiry.email.toLowerCase().includes(needle) ||
        inquiry.phone.toLowerCase().includes(needle) ||
        (inquiry.propertyTitle ?? '').toLowerCase().includes(needle)
      )
    })
  }, [items, q, statusFilter])

  const counts = useMemo(
    () =>
      STATUSES.reduce<Record<string, number>>(
        (acc, status) => ({ ...acc, [status]: items.filter((item) => item.status === status).length }),
        {},
      ),
    [items],
  )

  const changeStatus = async (inquiry: Inquiry, status: InquiryStatus) => {
    setBusyId(inquiry.id)
    try {
      const updated = await inquiryService.updateStatus(inquiry.id, status)
      setItems((prev) => prev.map((item) => (item.id === inquiry.id ? updated : item)))
      setSelected((prev) => (prev && prev.id === inquiry.id ? updated : prev))
    } catch (err) {
      toast.push(err instanceof Error ? err.message : t('common.error'), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const statusSelect = (inquiry: Inquiry) => (
    <select
      value={inquiry.status}
      disabled={busyId === inquiry.id}
      onChange={(event) => void changeStatus(inquiry, event.target.value as InquiryStatus)}
      aria-label={t('admin.inquiries.status')}
      className="rounded-lg border border-charcoal-900/12 bg-white px-2.5 py-1.5 text-xs text-charcoal-600 outline-none transition-colors focus:border-bronze-400"
    >
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {t(`admin.inquiries.statusOptions.${status}`)}
        </option>
      ))}
    </select>
  )

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <EmptyState
        icon={<Inbox className="h-6 w-6" />}
        title={t('common.error')}
        body="The inquiries endpoint could not be reached. Confirm the database is provisioned."
      />
    )
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl font-light text-charcoal-900">{t('admin.inquiries.title')}</h1>
        <p className="mt-1 text-sm text-charcoal-400">
          {filtered.length} / {items.length}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-4">
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === status ? '' : status))}
            className={cn(
              'rounded-xl border bg-white p-4 text-left transition-all duration-300',
              statusFilter === status
                ? 'border-bronze-400 ring-1 ring-bronze-400/30'
                : 'border-charcoal-900/8 hover:border-charcoal-900/20',
            )}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">
              {t(`admin.inquiries.statusOptions.${status}`)}
            </span>
            <p className="mt-2 font-display text-3xl font-light tabular-nums text-charcoal-900">
              {counts[status] ?? 0}
            </p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-charcoal-900/8 bg-white p-3">
        <label className="relative flex min-w-[220px] flex-1 items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-charcoal-400" />
          <input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={t('admin.topbar.search')}
            aria-label={t('admin.topbar.search')}
            className="field-boxed pl-9"
          />
        </label>
        {statusFilter ? (
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className="rounded-full border border-charcoal-900/15 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-charcoal-600 transition-colors hover:border-charcoal-900/40"
          >
            {t('properties.filters.reset')}
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Inbox className="h-6 w-6" />} title={t('admin.inquiries.empty')} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-charcoal-900/8 bg-white lg:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-charcoal-900/8 text-[10px] uppercase tracking-[0.16em] text-charcoal-400">
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.name')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.contact')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.property')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.message')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.date')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.inquiries.status')}</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filtered.map((inquiry) => (
                    <motion.tr
                      key={inquiry.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: busyId === inquiry.id ? 0.5 : 1 }}
                      className="border-b border-charcoal-900/6 text-sm last:border-0 hover:bg-ivory-50/70"
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelected(inquiry)}
                          className="font-medium text-charcoal-900 transition-colors hover:text-bronze-500"
                        >
                          {inquiry.name}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-xs text-charcoal-600">
                        <span className="block">{inquiry.email}</span>
                        <span className="block text-charcoal-400">{inquiry.phone || '—'}</span>
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3 text-charcoal-600">
                        {inquiry.propertyTitle ?? '—'}
                      </td>
                      <td className="max-w-[260px] px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelected(inquiry)}
                          className="block w-full truncate text-left text-charcoal-600 transition-colors hover:text-bronze-500"
                        >
                          {inquiry.message || '—'}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-charcoal-400">
                        {formatDateTime(inquiry.createdAt, locale)}
                      </td>
                      <td className="px-4 py-3">{statusSelect(inquiry)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {filtered.map((inquiry) => (
              <li key={inquiry.id} className="rounded-xl border border-charcoal-900/8 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelected(inquiry)}
                      className="block truncate text-sm font-medium text-charcoal-900"
                    >
                      {inquiry.name}
                    </button>
                    <span className="block truncate text-xs text-charcoal-400">{inquiry.email}</span>
                  </div>
                  <InquiryStatusBadge status={inquiry.status} />
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-charcoal-600">{inquiry.message}</p>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-charcoal-900/6 pt-3">
                  <span className="text-[11px] text-charcoal-400">{formatDateTime(inquiry.createdAt, locale)}</span>
                  {statusSelect(inquiry)}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <InquiryStatusBadge status={selected.status} />
              <span className="text-xs text-charcoal-400">{formatDateTime(selected.createdAt, locale)}</span>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="label">{t('admin.inquiries.contact')}</dt>
                <dd className="space-y-1">
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex items-center gap-2 text-charcoal-900 transition-colors hover:text-bronze-500"
                  >
                    <Mail className="h-3.5 w-3.5 text-bronze-500" />
                    {selected.email}
                  </a>
                  {selected.phone ? (
                    <>
                      <a
                        href={`tel:${selected.phone}`}
                        className="flex items-center gap-2 text-charcoal-900 transition-colors hover:text-bronze-500"
                      >
                        <Phone className="h-3.5 w-3.5 text-bronze-500" />
                        {selected.phone}
                      </a>
                      <a
                        href={buildWhatsAppLink(selected.phone, `Hello ${selected.name},`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-emerald-700 transition-colors hover:text-emerald-800"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="label">{t('admin.inquiries.property')}</dt>
                <dd className="text-charcoal-900">
                  {selected.propertyId ? (
                    <Link
                      to={`/admin/properties/${selected.propertyId}/edit`}
                      className="transition-colors hover:text-bronze-500"
                    >
                      {selected.propertyTitle ?? `#${selected.propertyId}`}
                    </Link>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
            </dl>

            <div>
              <span className="label">{t('admin.inquiries.message')}</span>
              <p className="whitespace-pre-line rounded-lg bg-ivory-100/70 px-4 py-3.5 text-sm leading-relaxed text-charcoal-600">
                {selected.message || '—'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-charcoal-900/8 pt-5">
              <span className="label mb-0 mr-1">{t('admin.inquiries.status')}</span>
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => void changeStatus(selected, status)}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-all duration-300',
                    selected.status === status
                      ? 'border-charcoal-900 bg-charcoal-900 text-ivory-100'
                      : 'border-charcoal-900/15 text-charcoal-600 hover:border-charcoal-900/40',
                  )}
                >
                  {t(`admin.inquiries.statusOptions.${status}`)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
