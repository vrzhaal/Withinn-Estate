import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Building2, CheckCircle2, FileEdit, Handshake, Inbox, ArrowUpRight, Activity } from 'lucide-react'
import { statsService, type DashboardStats } from '@/services/stats'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useCountUp } from '@/hooks/useCountUp'
import { formatPrice, formatDate } from '@/lib/format'
import { StatusBadge, InquiryStatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Reveal } from '@/components/ui/Reveal'
import type { InquiryStatus, PropertyStatus } from '@/types/property'

/* Chart palette derived from the brand tokens — bronze for the primary series,
   charcoal for the secondary, muted tints for categorical status bars. */
const BRONZE = '#C79A5B'
const CHARCOAL = '#443C36'
const STATUS_COLORS: Record<string, string> = {
  draft: '#B8AFA6',
  published: '#C79A5B',
  featured: '#8C6535',
  sold: '#4A342A',
  rented: '#6B4B3A',
  archived: '#DCD6D0',
}

function KpiCard({
  label,
  value,
  icon,
  delay,
}: {
  label: string
  value: number
  icon: ReactNode
  delay: number
}) {
  const counted = useCountUp(value, { duration: 1400 })
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className="group rounded-xl border border-charcoal-900/8 bg-white p-5 transition-shadow duration-500 hover:shadow-premium"
    >
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-bronze-100 text-bronze-500 transition-transform duration-500 group-hover:-translate-y-0.5">
          {icon}
        </span>
      </div>
      <p className="mt-5 font-display text-4xl font-light tabular-nums text-charcoal-900">{counted}</p>
    </motion.div>
  )
}

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-xl border border-charcoal-900/8 bg-white p-5 md:p-6">
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-600">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}

const chartTooltip = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid rgba(23,19,16,0.1)',
    fontSize: 12,
    fontFamily: 'Manrope, system-ui, sans-serif',
    boxShadow: '0 18px 40px -18px rgba(23,19,16,0.35)',
  },
  labelStyle: { color: '#443C36', fontWeight: 600 },
}

export default function AdminDashboard() {
  const { t, locale } = useLanguage()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    statsService
      .get()
      .then((data) => {
        if (!cancelled) setStats(data)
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

  const monthLabel = (key: string) => {
    const [year, month] = key.split('-').map(Number)
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { month: 'short' }).format(
      new Date(year, (month ?? 1) - 1, 1),
    )
  }

  const listings = useMemo(
    () => (stats?.listingsOverTime ?? []).map((d) => ({ ...d, label: monthLabel(d.month) })),
    [stats, locale],
  )
  const inquiryTrend = useMemo(
    () => (stats?.inquiriesOverTime ?? []).map((d) => ({ ...d, label: monthLabel(d.month) })),
    [stats, locale],
  )
  const breakdown = useMemo(
    () =>
      (stats?.statusBreakdown ?? []).map((d) => ({
        ...d,
        label: t(`statusLabels.${d.status}`),
      })),
    [stats, t],
  )

  /* Merge the two recent lists into one chronological timeline (§16). */
  const timeline = useMemo(() => {
    if (!stats) return []
    const entries = [
      ...stats.recentProperties.map((p) => ({
        id: `p-${p.id}`,
        at: p.createdAt,
        text: `${p.title} — ${t(`statusLabels.${p.status}`)}`,
      })),
      ...stats.recentInquiries.map((i) => ({
        id: `i-${i.id}`,
        at: i.createdAt,
        text: `${i.name}${i.propertyTitle ? ` · ${i.propertyTitle}` : ''}`,
      })),
    ]
    return entries.sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 7)
  }, [stats, t])

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-[132px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <EmptyState
        icon={<Activity className="h-6 w-6" />}
        title={t('common.error')}
        body="The dashboard statistics endpoint could not be reached. Confirm the database is provisioned and seeded."
      />
    )
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl font-light text-charcoal-900">{t('admin.dashboard.title')}</h1>
        <p className="mt-1 text-sm text-charcoal-400">{t('admin.dashboard.welcome')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          label={t('admin.dashboard.totalProperties')}
          value={stats.totalProperties}
          icon={<Building2 className="h-4 w-4" strokeWidth={1.6} />}
          delay={0}
        />
        <KpiCard
          label={t('admin.dashboard.published')}
          value={stats.publishedProperties}
          icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.6} />}
          delay={0.06}
        />
        <KpiCard
          label={t('admin.dashboard.drafts')}
          value={stats.draftProperties}
          icon={<FileEdit className="h-4 w-4" strokeWidth={1.6} />}
          delay={0.12}
        />
        <KpiCard
          label={t('admin.dashboard.sold')}
          value={stats.soldProperties}
          icon={<Handshake className="h-4 w-4" strokeWidth={1.6} />}
          delay={0.18}
        />
        <KpiCard
          label={t('admin.dashboard.totalInquiries')}
          value={stats.totalInquiries}
          icon={<Inbox className="h-4 w-4" strokeWidth={1.6} />}
          delay={0.24}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal>
          <Panel title={t('admin.dashboard.listingsOverTime')}>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={listings} margin={{ top: 6, right: 6, bottom: 0, left: -22 }}>
                  <defs>
                    <linearGradient id="listingsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BRONZE} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={BRONZE} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(23,19,16,0.06)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7A716A' }} />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#7A716A' }}
                  />
                  <Tooltip {...chartTooltip} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name={t('admin.dashboard.totalProperties')}
                    stroke={BRONZE}
                    strokeWidth={2}
                    fill="url(#listingsFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </Reveal>

        <Reveal delay={0.08}>
          <Panel title={t('admin.dashboard.inquiriesOverTime')}>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inquiryTrend} margin={{ top: 6, right: 6, bottom: 0, left: -22 }}>
                  <CartesianGrid stroke="rgba(23,19,16,0.06)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7A716A' }} />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#7A716A' }}
                  />
                  <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(23,19,16,0.04)' }} />
                  <Bar
                    dataKey="count"
                    name={t('admin.dashboard.totalInquiries')}
                    fill={CHARCOAL}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal className="lg:col-span-1">
          <Panel title={t('admin.dashboard.statusBreakdown')}>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdown} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 8 }}>
                  <CartesianGrid stroke="rgba(23,19,16,0.06)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={78}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#7A716A' }}
                  />
                  <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(23,19,16,0.04)' }} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
                    {breakdown.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? BRONZE} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </Reveal>

        <Reveal delay={0.06} className="lg:col-span-2">
          <Panel
            title={t('admin.dashboard.recentProperties')}
            action={
              <Link
                to="/admin/properties"
                className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-bronze-500 transition-colors hover:text-bronze-600"
              >
                {t('admin.propertiesTable.title')}
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          >
            {stats.recentProperties.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal-400">{t('admin.propertiesTable.empty')}</p>
            ) : (
              <ul className="divide-y divide-charcoal-900/6">
                {stats.recentProperties.map((property) => (
                  <li key={property.id} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/admin/properties/${property.id}/edit`}
                        className="block truncate text-sm font-medium text-charcoal-900 transition-colors hover:text-bronze-500"
                      >
                        {property.title}
                      </Link>
                      <span className="text-xs text-charcoal-400">{formatDate(property.createdAt, locale)}</span>
                    </div>
                    <span className="hidden text-xs tabular-nums text-charcoal-600 sm:block">
                      {formatPrice(property.price, property.currency)}
                    </span>
                    <StatusBadge status={property.status as PropertyStatus} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal>
          <Panel
            title={t('admin.dashboard.recentInquiries')}
            action={
              <Link
                to="/admin/inquiries"
                className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-bronze-500 transition-colors hover:text-bronze-600"
              >
                {t('admin.inquiries.title')}
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          >
            {stats.recentInquiries.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal-400">{t('admin.inquiries.empty')}</p>
            ) : (
              <ul className="divide-y divide-charcoal-900/6">
                {stats.recentInquiries.map((inquiry) => (
                  <li key={inquiry.id} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-charcoal-900">{inquiry.name}</p>
                      <span className="truncate text-xs text-charcoal-400">
                        {inquiry.propertyTitle ?? '—'} · {formatDate(inquiry.createdAt, locale)}
                      </span>
                    </div>
                    <InquiryStatusBadge status={inquiry.status as InquiryStatus} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </Reveal>

        <Reveal delay={0.08}>
          <Panel title={t('admin.dashboard.activity')}>
            {timeline.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal-400">{t('admin.inquiries.empty')}</p>
            ) : (
              <ol className="relative space-y-5 border-l border-charcoal-900/10 pl-5">
                {timeline.map((entry, index) => (
                  <motion.li
                    key={entry.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                    className="relative"
                  >
                    <span className="absolute -left-[26px] top-1.5 h-2 w-2 rounded-full bg-bronze-400 ring-4 ring-white" />
                    <p className="text-sm leading-snug text-charcoal-900">{entry.text}</p>
                    <span className="text-xs text-charcoal-400">{formatDate(entry.at, locale)}</span>
                  </motion.li>
                ))}
              </ol>
            )}
          </Panel>
        </Reveal>
      </div>
    </div>
  )
}
