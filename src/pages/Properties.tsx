import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { SearchX, Building2 } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useProperties } from '@/hooks/useProperties'
import { useSeo } from '@/hooks/useSeo'
import { useSettings } from '@/context/SettingsProvider'
import { PropertyCard } from '@/components/property/PropertyCard'
import { PropertyFilterBar } from '@/components/property/PropertyFilterBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { MOCK_PROPERTIES } from '@/data/mockProperties'
import type { PropertyFilters, PropertyType } from '@/types/property'

/** Filters live in the URL so a filtered view can be shared and restored. */
function filtersFromParams(params: URLSearchParams): PropertyFilters {
  const num = (key: string) => (params.get(key) ? Number(params.get(key)) : undefined)
  return {
    publicOnly: true,
    q: params.get('q') ?? '',
    location: params.get('location') ?? '',
    propertyType: (params.get('type') ?? '') as PropertyType | '',
    status: (params.get('status') ?? '') as PropertyFilters['status'],
    minPrice: num('min'),
    maxPrice: num('max'),
    bedrooms: num('beds'),
    bathrooms: num('baths'),
    sort: (params.get('sort') as PropertyFilters['sort']) ?? 'newest',
  }
}

export default function Properties() {
  const { t } = useLanguage()
  const { settings } = useSettings()
  const [params, setParams] = useSearchParams()
  const [panelOpen, setPanelOpen] = useState(false)

  const filters = useMemo(() => filtersFromParams(params), [params])

  // Debounce the free-text query so typing doesn't fire a request per keystroke.
  const [debouncedQ, setDebouncedQ] = useState(filters.q)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQ(filters.q), 320)
    return () => window.clearTimeout(timer)
  }, [filters.q])

  const { properties, loading } = useProperties({ ...filters, q: debouncedQ })

  useSeo({
    title: `${t('properties.title')} — ${settings.companyName}`,
    description: settings.seoDescription,
    canonicalPath: '/properties',
  })

  const locations = useMemo(() => {
    const source = properties.length > 0 ? properties : MOCK_PROPERTIES
    return Array.from(new Set(source.map((p) => p.location))).sort()
  }, [properties])

  const update = (next: Partial<PropertyFilters>) => {
    const merged = new URLSearchParams(params)
    const setOrDelete = (key: string, value: unknown) => {
      if (value === undefined || value === null || value === '') merged.delete(key)
      else merged.set(key, String(value))
    }
    if ('q' in next) setOrDelete('q', next.q)
    if ('location' in next) setOrDelete('location', next.location)
    if ('propertyType' in next) setOrDelete('type', next.propertyType)
    if ('status' in next) setOrDelete('status', next.status)
    if ('minPrice' in next) setOrDelete('min', next.minPrice)
    if ('maxPrice' in next) setOrDelete('max', next.maxPrice)
    if ('bedrooms' in next) setOrDelete('beds', next.bedrooms)
    if ('bathrooms' in next) setOrDelete('baths', next.bathrooms)
    if ('sort' in next) setOrDelete('sort', next.sort === 'newest' ? '' : next.sort)
    setParams(merged, { replace: true })
  }

  const hasQuery = Boolean(
    filters.q ||
      filters.location ||
      filters.propertyType ||
      filters.status ||
      filters.bedrooms ||
      filters.bathrooms ||
      filters.minPrice ||
      filters.maxPrice,
  )

  return (
    <div>
      {/* Page header */}
      <header data-scene="dusk" className="relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
        <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />
        <div
          className="pointer-events-none absolute -right-24 top-0 h-[380px] w-[380px] rounded-full bg-bronze-400/10 blur-[130px]"
          aria-hidden
        />
        <div className="shell relative">
          <motion.span
            className="eyebrow text-bronze-400"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            {t('properties.eyebrow')}
          </motion.span>
          <motion.h1
            className="heading-xl mt-5 uppercase text-ivory-50"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {t('properties.title')}
          </motion.h1>
          <motion.p
            className="mt-6 max-w-xl text-sm leading-relaxed text-ivory-200/65"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.24 }}
          >
            {settings.seoDescription}
          </motion.p>
        </div>
      </header>

      <div data-scene="light" className="shell pb-28">
        <PropertyFilterBar
          filters={filters}
          locations={locations}
          onChange={update}
          onReset={() => setParams(new URLSearchParams(), { replace: true })}
          resultCount={properties.length}
          open={panelOpen}
          onToggle={() => setPanelOpen((v) => !v)}
        />

        <div className="flex items-center justify-between gap-4 py-8">
          <p className="text-[11px] uppercase tracking-[0.16em] text-charcoal-400">
            {loading ? t('common.loading') : t('properties.resultsCount', { count: properties.length })}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="aspect-[3/4] w-full" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          hasQuery ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title={t('properties.noResults')}
              body={t('properties.noResultsHint')}
              action={
                <Button variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                  {t('properties.filters.reset')}
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title={t('errorStates.noPropertiesTitle')}
              body={t('errorStates.noPropertiesBody')}
            />
          )
        ) : (
          <motion.div layout className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {properties.map((property, index) => (
                <motion.div
                  key={property.id}
                  layout
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.65,
                    delay: Math.min(index * 0.06, 0.4),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  )
}
