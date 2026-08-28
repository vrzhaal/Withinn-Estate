import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Building2,
  Copy,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  DownloadCloud,
  EyeOff,
} from 'lucide-react'
import { propertyService } from '@/services/properties'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { formatDate, formatPrice, slugify } from '@/lib/format'
import { StatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/Modal'
import { ButtonLink } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { coverImage } from '@/components/property/PropertyCard'
import type { Property, PropertyInput, PropertyStatus, PropertyType } from '@/types/property'
import { cn } from '@/lib/cn'

const STATUSES: PropertyStatus[] = ['draft', 'published', 'featured', 'sold', 'rented', 'archived']
const TYPES: PropertyType[] = ['villa', 'house', 'apartment', 'estate', 'land', 'commercial']

/** Everything the API needs to recreate a listing, minus server-owned fields. */
function toInput(property: Property): PropertyInput {
  return {
    title: property.title,
    slug: property.slug,
    description: property.description,
    price: property.price,
    currency: property.currency,
    location: property.location,
    address: property.address,
    propertyType: property.propertyType,
    status: property.status,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    landSize: property.landSize,
    buildingSize: property.buildingSize,
    parking: property.parking,
    yearBuilt: property.yearBuilt,
    certificate: property.certificate,
    featured: property.featured,
    latitude: property.latitude,
    longitude: property.longitude,
    whatsappOverride: property.whatsappOverride,
    seoTitle: property.seoTitle,
    seoDescription: property.seoDescription,
    agentId: property.agentId,
    features: property.features,
    images: property.images.map((image, index) => ({
      imageUrl: image.imageUrl,
      sortOrder: index,
      isFeatured: image.isFeatured,
    })),
  }
}

function IconAction({
  label,
  onClick,
  children,
  tone = 'neutral',
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
  tone?: 'neutral' | 'danger'
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg border border-charcoal-900/10 transition-all duration-300',
        tone === 'danger'
          ? 'text-charcoal-400 hover:border-rose-500/40 hover:bg-rose-50 hover:text-rose-600'
          : 'text-charcoal-400 hover:border-bronze-400/50 hover:bg-bronze-100/60 hover:text-bronze-600',
      )}
    >
      {children}
    </button>
  )
}

export default function AdminProperties() {
  const { t, locale } = useLanguage()
  const navigate = useNavigate()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Property | null>(null)
  const [seeding, setSeeding] = useState(false)

  const q = searchParams.get('q') ?? ''
  const status = (searchParams.get('status') ?? '') as PropertyStatus | ''
  const type = (searchParams.get('type') ?? '') as PropertyType | ''

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await propertyService.list({ publicOnly: false, sort: 'newest' })
      setItems(data)
    } catch {
      toast.push(t('common.error'), 'error')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /* Filtering stays client-side: the admin list is small and it keeps typing instant. */
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return items.filter((property) => {
      if (status && property.status !== status) return false
      if (type && property.propertyType !== type) return false
      if (!needle) return true
      return (
        property.title.toLowerCase().includes(needle) ||
        property.location.toLowerCase().includes(needle) ||
        property.slug.toLowerCase().includes(needle)
      )
    })
  }, [items, q, status, type])

  const togglePublish = async (property: Property) => {
    const nextStatus: PropertyStatus = property.status === 'draft' || property.status === 'archived' ? 'published' : 'draft'
    setBusyId(property.id)
    try {
      const updated = await propertyService.patch(property.id, { status: nextStatus })
      setItems((prev) => prev.map((item) => (item.id === property.id ? updated : item)))
      toast.push(
        nextStatus === 'published' ? t('admin.propertiesTable.publish') : t('admin.propertiesTable.unpublish'),
      )
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const duplicate = async (property: Property) => {
    setBusyId(property.id)
    try {
      const base = toInput(property)
      const created = await propertyService.create({
        ...base,
        title: `${base.title} (Copy)`,
        slug: slugify(`${base.slug}-copy-${Date.now().toString(36)}`),
        status: 'draft',
        featured: false,
      })
      setItems((prev) => [created, ...prev])
      toast.push(t('admin.propertiesTable.duplicate'))
      navigate(`/admin/properties/${created.id}/edit`)
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    const target = pendingDelete
    setPendingDelete(null)
    setBusyId(target.id)
    try {
      await propertyService.remove(target.id)
      setItems((prev) => prev.filter((item) => item.id !== target.id))
      toast.push(t('admin.propertiesTable.delete'))
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const runSeed = async () => {
    setSeeding(true)
    try {
      const result = await propertyService.seed()
      toast.push(`Seeded ${result.properties} properties.`)
      await load()
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setSeeding(false)
    }
  }

  const rowActions = (property: Property) => (
    <div className="flex items-center justify-end gap-1.5">
      <IconAction
        label={t('admin.propertiesTable.view')}
        onClick={() => window.open(`/properties/${property.slug}`, '_blank', 'noopener')}
      >
        <Eye className="h-4 w-4" strokeWidth={1.6} />
      </IconAction>
      <IconAction
        label={t('admin.propertiesTable.edit')}
        onClick={() => navigate(`/admin/properties/${property.id}/edit`)}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.6} />
      </IconAction>
      <IconAction label={t('admin.propertiesTable.duplicate')} onClick={() => void duplicate(property)}>
        <Copy className="h-4 w-4" strokeWidth={1.6} />
      </IconAction>
      <IconAction
        label={
          property.status === 'draft' || property.status === 'archived'
            ? t('admin.propertiesTable.publish')
            : t('admin.propertiesTable.unpublish')
        }
        onClick={() => void togglePublish(property)}
      >
        {property.status === 'draft' || property.status === 'archived' ? (
          <Upload className="h-4 w-4" strokeWidth={1.6} />
        ) : (
          <EyeOff className="h-4 w-4" strokeWidth={1.6} />
        )}
      </IconAction>
      <IconAction label={t('admin.propertiesTable.delete')} tone="danger" onClick={() => setPendingDelete(property)}>
        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
      </IconAction>
    </div>
  )

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light text-charcoal-900">{t('admin.propertiesTable.title')}</h1>
          <p className="mt-1 text-sm text-charcoal-400">
            {filtered.length} / {items.length}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {items.length === 0 && !loading ? (
            <button
              type="button"
              onClick={() => void runSeed()}
              disabled={seeding}
              className="inline-flex items-center gap-2 rounded-full border border-charcoal-900/15 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal-600 transition-colors hover:border-charcoal-900/40 disabled:opacity-60"
            >
              <DownloadCloud className="h-3.5 w-3.5" />
              {seeding ? t('admin.propertyForm.saving') : 'Seed sample data'}
            </button>
          ) : null}
          <ButtonLink to="/admin/properties/new" size="sm" icon={<Plus className="h-3.5 w-3.5" />}>
            {t('admin.propertiesTable.add')}
          </ButtonLink>
        </div>
      </header>

      {/* Search + filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-charcoal-900/8 bg-white p-3">
        <label className="relative flex min-w-[220px] flex-1 items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-charcoal-400" />
          <input
            type="search"
            value={q}
            onChange={(event) => setParam('q', event.target.value)}
            placeholder={t('admin.topbar.search')}
            aria-label={t('admin.topbar.search')}
            className="field-boxed pl-9"
          />
        </label>
        <select
          value={status}
          onChange={(event) => setParam('status', event.target.value)}
          aria-label={t('admin.propertiesTable.status')}
          className="field-boxed w-auto min-w-[150px]"
        >
          <option value="">{t('admin.propertiesTable.status')}</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {t(`statusLabels.${value}`)}
            </option>
          ))}
        </select>
        <select
          value={type}
          onChange={(event) => setParam('type', event.target.value)}
          aria-label={t('admin.propertiesTable.type')}
          className="field-boxed w-auto min-w-[150px]"
        >
          <option value="">{t('admin.propertiesTable.type')}</option>
          {TYPES.map((value) => (
            <option key={value} value={value}>
              {t(`propertyTypes.${value}`)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[74px] rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title={items.length === 0 ? t('errorStates.noPropertiesTitle') : t('properties.noResults')}
          body={items.length === 0 ? t('admin.propertiesTable.empty') : t('properties.noResultsHint')}
          action={
            <ButtonLink to="/admin/properties/new" size="sm" icon={<Plus className="h-3.5 w-3.5" />}>
              {t('admin.propertiesTable.add')}
            </ButtonLink>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-charcoal-900/8 bg-white lg:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-charcoal-900/8 text-[10px] uppercase tracking-[0.16em] text-charcoal-400">
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.image')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.name')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.location')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.price')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.type')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.status')}</th>
                  <th className="px-4 py-3 font-semibold">{t('admin.propertiesTable.created')}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t('admin.propertiesTable.actions')}</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filtered.map((property) => (
                    <motion.tr
                      key={property.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: busyId === property.id ? 0.5 : 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-b border-charcoal-900/6 text-sm last:border-0 hover:bg-ivory-50/70"
                    >
                      <td className="px-4 py-3">
                        <img
                          src={coverImage(property)}
                          alt=""
                          loading="lazy"
                          className="h-12 w-16 rounded-md object-cover"
                        />
                      </td>
                      <td className="max-w-[240px] px-4 py-3">
                        <Link
                          to={`/admin/properties/${property.id}/edit`}
                          className="block truncate font-medium text-charcoal-900 transition-colors hover:text-bronze-500"
                        >
                          {property.title}
                        </Link>
                        <span className="block truncate text-xs text-charcoal-400">/{property.slug}</span>
                      </td>
                      <td className="px-4 py-3 text-charcoal-600">{property.location}</td>
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-charcoal-600">
                        {formatPrice(property.price, property.currency)}
                      </td>
                      <td className="px-4 py-3 text-charcoal-600">{t(`propertyTypes.${property.propertyType}`)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={property.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-charcoal-400">
                        {formatDate(property.createdAt, locale)}
                      </td>
                      <td className="px-4 py-3">{rowActions(property)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Mobile cards (§28) */}
          <ul className="space-y-3 lg:hidden">
            {filtered.map((property) => (
              <li
                key={property.id}
                className={cn(
                  'rounded-xl border border-charcoal-900/8 bg-white p-3 transition-opacity',
                  busyId === property.id && 'opacity-50',
                )}
              >
                <div className="flex gap-3">
                  <img
                    src={coverImage(property)}
                    alt=""
                    loading="lazy"
                    className="h-20 w-24 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/admin/properties/${property.id}/edit`}
                      className="block truncate text-sm font-medium text-charcoal-900"
                    >
                      {property.title}
                    </Link>
                    <p className="truncate text-xs text-charcoal-400">{property.location}</p>
                    <p className="mt-1 text-sm tabular-nums text-charcoal-600">
                      {formatPrice(property.price, property.currency)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusBadge status={property.status} />
                      <span className="text-[11px] text-charcoal-400">{formatDate(property.createdAt, locale)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 border-t border-charcoal-900/6 pt-3">{rowActions(property)}</div>
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.title ?? ''}
        body={t('admin.propertiesTable.deleteConfirm')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
