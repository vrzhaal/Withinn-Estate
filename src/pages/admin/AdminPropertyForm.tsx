import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Send, Sparkles, Trash2 } from 'lucide-react'
import { propertyService } from '@/services/properties'
import { agentService } from '@/services/agents'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { slugify } from '@/lib/format'
import { useToast } from '@/components/ui/Toast'
import { Spinner, LoadingBlock } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/Modal'
import { ImageUploader, type PendingImage } from '@/components/admin/ImageUploader'
import type {
  Agent,
  Property,
  PropertyImage,
  PropertyInput,
  PropertyStatus,
  PropertyType,
} from '@/types/property'
import { cn } from '@/lib/cn'

const TYPES: PropertyType[] = ['villa', 'house', 'apartment', 'estate', 'land', 'commercial']
const STATUSES: PropertyStatus[] = ['draft', 'published', 'featured', 'sold', 'rented', 'archived']
const FEATURE_KEYS = [
  'pool',
  'garden',
  'garage',
  'parking',
  'furnished',
  'ocean_view',
  'smart_home',
  'security',
  'air_conditioning',
]
const CURRENCIES = ['IDR', 'USD', 'EUR', 'SGD', 'AUD']
const CERTIFICATES = ['SHM', 'HGB', 'Leasehold', 'Strata Title', 'Hak Pakai']

const EMPTY: PropertyInput = {
  title: '',
  slug: '',
  description: '',
  price: 0,
  currency: 'IDR',
  location: '',
  address: '',
  propertyType: 'villa',
  status: 'draft',
  bedrooms: 0,
  bathrooms: 0,
  landSize: 0,
  buildingSize: 0,
  parking: 0,
  yearBuilt: null,
  certificate: 'SHM',
  featured: false,
  latitude: null,
  longitude: null,
  whatsappOverride: '',
  seoTitle: '',
  seoDescription: '',
  agentId: null,
  features: [],
  images: [],
}

function Section({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-xl border border-charcoal-900/8 bg-white p-5 md:p-6', className)}>
      <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-600">{title}</h2>
      {children}
    </section>
  )
}

function Field({
  label,
  children,
  error,
  className,
}: {
  label: string
  children: React.ReactNode
  error?: string
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="label">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[11px] text-rose-600">{error}</span> : null}
    </label>
  )
}

interface AdminPropertyFormProps {
  mode: 'create' | 'edit'
}

export default function AdminPropertyForm({ mode }: AdminPropertyFormProps) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const toast = useToast()
  const { id } = useParams<{ id: string }>()

  const [form, setForm] = useState<PropertyInput>(EMPTY)
  const [images, setImages] = useState<PropertyImage[]>([])
  const [pending, setPending] = useState<PendingImage[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(mode === 'edit')
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const propertyId = mode === 'edit' ? Number(id) : null

  useEffect(() => {
    void agentService.list().then(setAgents)
  }, [])

  useEffect(() => {
    if (mode !== 'edit' || !propertyId) return
    let cancelled = false
    setLoading(true)
    propertyService
      .get(propertyId)
      .then((property) => {
        if (cancelled) return
        if (!property) {
          setNotFound(true)
          return
        }
        setForm(toInput(property))
        setImages([...property.images].sort((a, b) => a.sortOrder - b.sortOrder))
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [mode, propertyId])

  const set = <K extends keyof PropertyInput>(key: K, value: PropertyInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const onTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
  }

  const toggleFeature = (feature: string) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((item) => item !== feature)
        : [...prev.features, feature],
    }))
  }

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (form.title.trim().length < 3) next.title = 'At least 3 characters.'
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) next.slug = 'Lowercase letters, numbers and hyphens only.'
    if (form.location.trim().length < 2) next.location = 'Required.'
    if (!Number.isFinite(form.price) || form.price < 0) next.price = 'Enter a valid price.'
    if (form.yearBuilt != null && (form.yearBuilt < 1900 || form.yearBuilt > 2100)) {
      next.yearBuilt = 'Between 1900 and 2100.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  /** Uploads any queued files against a known property id, then syncs order. */
  const flushPending = useCallback(
    async (targetId: number, existing: PropertyImage[]): Promise<PropertyImage[]> => {
      if (pending.length === 0) return existing
      setUploading(true)
      let current = [...existing]
      const failed: string[] = []
      for (const item of pending) {
        try {
          const uploaded = await propertyService.uploadImage(targetId, item.file)
          current = [...current, uploaded]
        } catch (error) {
          failed.push(`${item.file.name}: ${error instanceof Error ? error.message : 'upload failed'}`)
        }
      }
      setUploading(false)
      setPending([])
      if (failed.length) toast.push(`${t('errorStates.uploadErrorTitle')} — ${failed.join('; ')}`, 'error')
      return current
    },
    [pending, t, toast],
  )

  const save = async (statusOverride?: PropertyStatus) => {
    if (!validate()) {
      toast.push(t('admin.propertyForm.validationError'), 'error')
      return
    }
    setSaving(true)
    const payload: PropertyInput = {
      ...form,
      status: statusOverride ?? form.status,
      seoTitle: form.seoTitle || form.title,
      seoDescription: form.seoDescription || form.description.slice(0, 200),
      images: images.map((image, index) => ({
        imageUrl: image.imageUrl,
        sortOrder: index,
        isFeatured: image.isFeatured,
      })),
    }

    try {
      if (mode === 'create') {
        const created = await propertyService.create(payload)
        const withUploads = await flushPending(created.id, created.images)
        setImages(withUploads)
        toast.push(t('admin.propertyForm.saved'))
        navigate(`/admin/properties/${created.id}/edit`, { replace: true })
      } else if (propertyId) {
        const updated = await propertyService.update(propertyId, payload)
        const withUploads = await flushPending(propertyId, updated.images)
        setImages([...withUploads].sort((a, b) => a.sortOrder - b.sortOrder))
        setForm((prev) => ({ ...prev, status: payload.status }))
        toast.push(t('admin.propertyForm.saved'))
      }
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void save()
  }

  /* --- image handlers ------------------------------------------------ */

  const addFiles = async (files: File[]) => {
    // In edit mode we can upload immediately; in create mode we queue until the
    // property exists so uploads always attach to a real record.
    if (mode === 'edit' && propertyId) {
      setUploading(true)
      for (const file of files) {
        try {
          const uploaded = await propertyService.uploadImage(propertyId, file)
          setImages((prev) => [...prev, uploaded])
        } catch (error) {
          toast.push(
            `${t('errorStates.uploadErrorTitle')} — ${error instanceof Error ? error.message : file.name}`,
            'error',
          )
        }
      }
      setUploading(false)
      return
    }
    setPending((prev) => [
      ...prev,
      ...files.map((file) => ({ key: `${file.name}-${file.size}-${prev.length}`, file, preview: URL.createObjectURL(file) })),
    ])
  }

  const removeImage = async (imageId: number) => {
    const snapshot = images
    setImages((prev) => prev.filter((image) => image.id !== imageId))
    if (mode === 'edit' && propertyId) {
      try {
        await propertyService.deleteImage(propertyId, imageId)
      } catch (error) {
        setImages(snapshot)
        toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
      }
    }
  }

  const moveImage = async (imageId: number, direction: -1 | 1) => {
    const index = images.findIndex((image) => image.id === imageId)
    const target = index + direction
    if (index < 0 || target < 0 || target >= images.length) return
    const next = [...images]
    ;[next[index], next[target]] = [next[target], next[index]]
    setImages(next)
    if (mode === 'edit' && propertyId) {
      try {
        await propertyService.reorderImages(
          propertyId,
          next.map((image) => image.id),
        )
      } catch {
        toast.push(t('common.error'), 'error')
      }
    }
  }

  const setCover = async (imageId: number) => {
    setImages((prev) => prev.map((image) => ({ ...image, isFeatured: image.id === imageId })))
    if (mode === 'edit' && propertyId) {
      try {
        await propertyService.setFeaturedImage(propertyId, imageId)
      } catch {
        toast.push(t('common.error'), 'error')
      }
    }
  }

  const removeProperty = async () => {
    if (!propertyId) return
    setConfirmDelete(false)
    try {
      await propertyService.remove(propertyId)
      toast.push(t('admin.propertiesTable.delete'))
      navigate('/admin/properties', { replace: true })
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    }
  }

  const agentOptions = useMemo(
    () => agents.map((agent) => ({ value: agent.id, label: `${agent.name} — ${agent.email}` })),
    [agents],
  )

  if (loading) return <LoadingBlock className="py-32" label={t('common.loading')} />

  if (notFound) {
    return (
      <EmptyState
        icon={<Trash2 className="h-6 w-6" />}
        title={t('errorStates.notFoundTitle')}
        body={t('errorStates.notFoundBody')}
        action={
          <button
            type="button"
            onClick={() => navigate('/admin/properties')}
            className="rounded-full bg-charcoal-900 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-100"
          >
            {t('admin.propertiesTable.title')}
          </button>
        }
      />
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 pb-24">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/admin/properties')}
            className="mb-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-charcoal-400 transition-colors hover:text-bronze-500"
          >
            <ArrowLeft className="h-3 w-3" />
            {t('admin.propertiesTable.title')}
          </button>
          <h1 className="font-display text-3xl font-light text-charcoal-900">
            {mode === 'create' ? t('admin.propertyForm.newTitle') : t('admin.propertyForm.editTitle')}
          </h1>
        </div>
        {mode === 'edit' ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-rose-600 transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t('common.delete')}
          </button>
        ) : null}
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Section title={t('admin.propertyForm.sectionBasics')}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.propertyForm.title')} error={errors.title} className="sm:col-span-2">
                <input
                  required
                  value={form.title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  className="field-boxed"
                  placeholder="Luxury Villa Seminyak"
                />
              </Field>

              <Field label={t('admin.propertyForm.slug')} error={errors.slug} className="sm:col-span-2">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-xs text-charcoal-400">/properties/</span>
                  <input
                    required
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true)
                      set('slug', slugify(event.target.value))
                    }}
                    className="field-boxed"
                    placeholder="luxury-villa-seminyak"
                  />
                </div>
              </Field>

              <Field label={t('admin.propertyForm.price')} error={errors.price}>
                <input
                  required
                  type="number"
                  min={0}
                  step={1000000}
                  value={form.price}
                  onChange={(event) => set('price', Number(event.target.value))}
                  className="field-boxed tabular-nums"
                />
              </Field>

              <Field label={t('admin.propertyForm.currency')}>
                <select
                  value={form.currency}
                  onChange={(event) => set('currency', event.target.value)}
                  className="field-boxed"
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t('admin.propertyForm.location')} error={errors.location}>
                <input
                  required
                  value={form.location}
                  onChange={(event) => set('location', event.target.value)}
                  className="field-boxed"
                  placeholder="Bali, Indonesia"
                />
              </Field>

              <Field label={t('admin.propertyForm.address')}>
                <input
                  value={form.address}
                  onChange={(event) => set('address', event.target.value)}
                  className="field-boxed"
                  placeholder="Jl. Kayu Aya, Seminyak"
                />
              </Field>

              <Field label={t('admin.propertyForm.propertyType')}>
                <select
                  value={form.propertyType}
                  onChange={(event) => set('propertyType', event.target.value as PropertyType)}
                  className="field-boxed"
                >
                  {TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`propertyTypes.${type}`)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t('admin.propertyForm.status')}>
                <select
                  value={form.status}
                  onChange={(event) => set('status', event.target.value as PropertyStatus)}
                  className="field-boxed"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {t(`statusLabels.${status}`)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t('admin.propertyForm.description')} className="sm:col-span-2">
                <textarea
                  rows={7}
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                  className="field-boxed resize-y leading-relaxed"
                  placeholder="An architectural statement moments from the beach…"
                />
              </Field>
            </div>
          </Section>

          <Section title={t('admin.propertyForm.sectionDetails')}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ['bedrooms', t('admin.propertyForm.bedrooms')],
                  ['bathrooms', t('admin.propertyForm.bathrooms')],
                  ['landSize', t('admin.propertyForm.landSize')],
                  ['buildingSize', t('admin.propertyForm.buildingSize')],
                  ['parking', t('admin.propertyForm.parking')],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input
                    type="number"
                    min={0}
                    value={form[key] as number}
                    onChange={(event) => set(key, Number(event.target.value) as never)}
                    className="field-boxed tabular-nums"
                  />
                </Field>
              ))}

              <Field label={t('admin.propertyForm.yearBuilt')} error={errors.yearBuilt}>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={form.yearBuilt ?? ''}
                  onChange={(event) => set('yearBuilt', event.target.value ? Number(event.target.value) : null)}
                  className="field-boxed tabular-nums"
                  placeholder="2022"
                />
              </Field>

              <Field label={t('admin.propertyForm.certificate')}>
                <select
                  value={form.certificate}
                  onChange={(event) => set('certificate', event.target.value)}
                  className="field-boxed"
                >
                  {CERTIFICATES.map((certificate) => (
                    <option key={certificate} value={certificate}>
                      {certificate}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t('admin.propertyForm.agent')}>
                <select
                  value={form.agentId ?? ''}
                  onChange={(event) => set('agentId', event.target.value ? Number(event.target.value) : null)}
                  className="field-boxed"
                >
                  <option value="">—</option>
                  {agentOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>

          <Section title={t('admin.propertyForm.sectionFeatures')}>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {FEATURE_KEYS.map((feature) => {
                const active = form.features.includes(feature)
                return (
                  <button
                    key={feature}
                    type="button"
                    onClick={() => toggleFeature(feature)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-xs transition-all duration-300',
                      active
                        ? 'border-bronze-400 bg-bronze-100/60 text-charcoal-900'
                        : 'border-charcoal-900/10 text-charcoal-600 hover:border-charcoal-900/25',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
                        active ? 'border-bronze-500 bg-bronze-400 text-charcoal-900' : 'border-charcoal-900/25',
                      )}
                    >
                      {active ? (
                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="M2 6.5 4.5 9 10 3.5" />
                        </svg>
                      ) : null}
                    </span>
                    {t(`features.${feature}`)}
                  </button>
                )
              })}
            </div>
          </Section>

          <Section title={t('admin.propertyForm.sectionImages')}>
            {mode === 'create' ? (
              <p className="mb-4 rounded-lg border border-bronze-400/25 bg-bronze-100/40 px-4 py-3 text-xs leading-relaxed text-charcoal-600">
                Images are queued now and uploaded to Netlify Blobs the moment the property is saved.
              </p>
            ) : null}
            <ImageUploader
              images={images}
              pending={pending}
              uploading={uploading}
              onAddFiles={(files) => void addFiles(files)}
              onRemovePending={(key) => setPending((prev) => prev.filter((item) => item.key !== key))}
              onRemoveImage={(imageId) => void removeImage(imageId)}
              onMoveImage={(imageId, direction) => void moveImage(imageId, direction)}
              onSetCover={(imageId) => void setCover(imageId)}
            />
          </Section>

          <Section title={t('admin.propertyForm.sectionLocation')}>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label={t('admin.propertyForm.latitude')}>
                <input
                  type="number"
                  step="any"
                  value={form.latitude ?? ''}
                  onChange={(event) => set('latitude', event.target.value ? Number(event.target.value) : null)}
                  className="field-boxed tabular-nums"
                  placeholder="-8.6912"
                />
              </Field>
              <Field label={t('admin.propertyForm.longitude')}>
                <input
                  type="number"
                  step="any"
                  value={form.longitude ?? ''}
                  onChange={(event) => set('longitude', event.target.value ? Number(event.target.value) : null)}
                  className="field-boxed tabular-nums"
                  placeholder="115.1656"
                />
              </Field>
              <Field label={t('admin.propertyForm.whatsapp')}>
                <input
                  value={form.whatsappOverride}
                  onChange={(event) => set('whatsappOverride', event.target.value)}
                  className="field-boxed"
                  placeholder="+62XXXXXXXXXX"
                />
              </Field>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-charcoal-400">
              Leave the WhatsApp override empty to inherit the agent number, then the global number from Settings.
            </p>
          </Section>

          <Section title={t('admin.propertyForm.sectionSeo')}>
            <div className="grid gap-5">
              <Field label={t('admin.propertyForm.seoTitle')}>
                <input
                  value={form.seoTitle}
                  onChange={(event) => set('seoTitle', event.target.value)}
                  className="field-boxed"
                  placeholder={form.title || 'Luxury Villa Seminyak'}
                />
              </Field>
              <Field label={t('admin.propertyForm.seoDescription')}>
                <textarea
                  rows={3}
                  value={form.seoDescription}
                  onChange={(event) => set('seoDescription', event.target.value)}
                  className="field-boxed resize-y"
                />
              </Field>
            </div>
          </Section>
        </div>

        {/* Sticky action rail */}
        <aside className="xl:sticky xl:top-[88px] xl:self-start">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4 rounded-xl border border-charcoal-900/8 bg-white p-5"
          >
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => set('featured', event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-bronze-400"
              />
              <span>
                <span className="block text-sm font-medium text-charcoal-900">
                  {t('admin.propertyForm.featured')}
                </span>
                <span className="block text-[11px] text-charcoal-400">
                  Featured listings lead the homepage carousel.
                </span>
              </span>
            </label>

            <div className="space-y-2.5 border-t border-charcoal-900/8 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal-900 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory-100 transition-colors duration-500 hover:bg-brown-600 disabled:opacity-60"
              >
                {saving ? <Spinner /> : <Save className="h-3.5 w-3.5" />}
                {saving ? t('admin.propertyForm.saving') : t('admin.propertyForm.save')}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void save('draft')}
                className="w-full rounded-full border border-charcoal-900/15 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal-600 transition-colors hover:border-charcoal-900/40 disabled:opacity-60"
              >
                {t('admin.propertyForm.saveDraft')}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void save('published')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-bronze-400 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-900 transition-colors hover:bg-bronze-300 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {t('admin.propertyForm.publish')}
              </button>
            </div>

            {mode === 'edit' && form.slug ? (
              <a
                href={`/properties/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border-t border-charcoal-900/8 pt-4 text-[11px] uppercase tracking-[0.16em] text-bronze-500 transition-colors hover:text-bronze-600"
              >
                <Sparkles className="h-3 w-3" />
                {t('admin.propertiesTable.view')}
              </a>
            ) : null}
          </motion.div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={form.title}
        body={t('admin.propertiesTable.deleteConfirm')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={() => void removeProperty()}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  )
}

/** Property → editable input shape. */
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
