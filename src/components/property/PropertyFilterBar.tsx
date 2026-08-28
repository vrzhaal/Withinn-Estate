import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { cn } from '@/lib/cn'
import type { PropertyFilters, PropertyType } from '@/types/property'

const TYPES: PropertyType[] = ['villa', 'house', 'apartment', 'estate', 'land', 'commercial']
const SORTS: NonNullable<PropertyFilters['sort']>[] = ['newest', 'price-asc', 'price-desc', 'featured']
const ROOM_OPTIONS = [1, 2, 3, 4, 5]
const PRICE_STEPS = [
  { label: '< 3 M', min: undefined, max: 3_000_000_000 },
  { label: '3 – 6 M', min: 3_000_000_000, max: 6_000_000_000 },
  { label: '6 – 10 M', min: 6_000_000_000, max: 10_000_000_000 },
  { label: '> 10 M', min: 10_000_000_000, max: undefined },
]

interface FilterBarProps {
  filters: PropertyFilters
  locations: string[]
  onChange: (next: Partial<PropertyFilters>) => void
  onReset: () => void
  resultCount: number
  open: boolean
  onToggle: () => void
}

export function PropertyFilterBar({
  filters,
  locations,
  onChange,
  onReset,
  resultCount,
  open,
  onToggle,
}: FilterBarProps) {
  const { t } = useLanguage()

  const activeCount = [
    filters.location,
    filters.propertyType,
    filters.status,
    filters.bedrooms,
    filters.bathrooms,
    filters.minPrice,
    filters.maxPrice,
  ].filter((v) => v !== undefined && v !== '' && v !== null).length

  const priceActive = (step: (typeof PRICE_STEPS)[number]) =>
    filters.minPrice === step.min && filters.maxPrice === step.max

  return (
    <div className="sticky top-[72px] z-30 -mx-6 border-b border-charcoal-900/8 bg-ivory-100/90 px-6 backdrop-blur-xl md:-mx-10 md:px-10 lg:-mx-16 lg:px-16">
      <div className="flex flex-wrap items-center gap-4 py-5">
        <label className="relative flex min-w-[200px] flex-1 items-center">
          <Search className="pointer-events-none absolute left-0 h-4 w-4 text-charcoal-400" />
          <input
            type="search"
            value={filters.q ?? ''}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder={t('properties.searchPlaceholder')}
            aria-label={t('properties.searchPlaceholder')}
            className="field pl-7"
          />
        </label>

        <select
          value={filters.sort ?? 'newest'}
          onChange={(event) => onChange({ sort: event.target.value as PropertyFilters['sort'] })}
          aria-label={t('properties.filters.sort')}
          className="field w-auto min-w-[170px] cursor-pointer"
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(`properties.sortOptions.${sort}`)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-all duration-500 ease-premium',
            open || activeCount > 0
              ? 'border-charcoal-900 bg-charcoal-900 text-ivory-100'
              : 'border-charcoal-900/20 text-charcoal-600 hover:border-charcoal-900',
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {t('properties.filters.reset').split(' ')[0]}
          {activeCount > 0 ? (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-bronze-400 px-1 text-[9px] font-bold text-charcoal-900">
              {activeCount}
            </span>
          ) : null}
        </button>
      </div>

      {open ? (
        <div className="grid gap-x-8 gap-y-6 border-t border-charcoal-900/8 py-7 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="label">{t('properties.filters.location')}</span>
            <select
              value={filters.location ?? ''}
              onChange={(event) => onChange({ location: event.target.value })}
              className="field cursor-pointer"
            >
              <option value="">{t('properties.filters.allLocations')}</option>
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="label">{t('properties.filters.type')}</span>
            <select
              value={filters.propertyType ?? ''}
              onChange={(event) => onChange({ propertyType: event.target.value as PropertyType | '' })}
              className="field cursor-pointer"
            >
              <option value="">{t('properties.filters.allTypes')}</option>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`propertyTypes.${type}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="label">{t('properties.filters.status')}</span>
            <select
              value={filters.status ?? ''}
              onChange={(event) => onChange({ status: event.target.value as PropertyFilters['status'] })}
              className="field cursor-pointer"
            >
              <option value="">{t('properties.filters.allStatus')}</option>
              {(['published', 'featured', 'sold', 'rented'] as const).map((status) => (
                <option key={status} value={status}>
                  {t(`statusLabels.${status}`)}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="label">{t('properties.filters.price')}</span>
            <div className="flex flex-wrap gap-2">
              {PRICE_STEPS.map((step) => (
                <button
                  key={step.label}
                  type="button"
                  onClick={() =>
                    onChange(
                      priceActive(step)
                        ? { minPrice: undefined, maxPrice: undefined }
                        : { minPrice: step.min, maxPrice: step.max },
                    )
                  }
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-all duration-400',
                    priceActive(step)
                      ? 'border-bronze-400 bg-bronze-400/15 text-bronze-600'
                      : 'border-charcoal-900/15 text-charcoal-400 hover:border-charcoal-900/40 hover:text-charcoal-900',
                  )}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="label">{t('properties.filters.bedrooms')}</span>
            <RoomPicker
              value={filters.bedrooms}
              onSelect={(value) => onChange({ bedrooms: value })}
              anyLabel={t('properties.filters.any')}
            />
          </div>

          <div>
            <span className="label">{t('properties.filters.bathrooms')}</span>
            <RoomPicker
              value={filters.bathrooms}
              onSelect={(value) => onChange({ bathrooms: value })}
              anyLabel={t('properties.filters.any')}
            />
          </div>

          <div className="flex items-end justify-between gap-4 sm:col-span-2 lg:col-span-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-charcoal-400">
              {t('properties.resultsCount', { count: resultCount })}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal-600 transition-colors hover:text-bronze-500"
            >
              <X className="h-3 w-3" />
              {t('properties.filters.reset')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function RoomPicker({
  value,
  onSelect,
  anyLabel,
}: {
  value?: number
  onSelect: (value: number | undefined) => void
  anyLabel: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        className={cn(
          'rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-all duration-400',
          !value
            ? 'border-bronze-400 bg-bronze-400/15 text-bronze-600'
            : 'border-charcoal-900/15 text-charcoal-400 hover:border-charcoal-900/40',
        )}
      >
        {anyLabel}
      </button>
      {ROOM_OPTIONS.map((count) => (
        <button
          key={count}
          type="button"
          onClick={() => onSelect(value === count ? undefined : count)}
          className={cn(
            'h-8 w-8 rounded-full border text-[11px] font-medium transition-all duration-400',
            value === count
              ? 'border-bronze-400 bg-bronze-400/15 text-bronze-600'
              : 'border-charcoal-900/15 text-charcoal-400 hover:border-charcoal-900/40 hover:text-charcoal-900',
          )}
        >
          {count}
          {count === 5 ? '+' : ''}
        </button>
      ))}
    </div>
  )
}
