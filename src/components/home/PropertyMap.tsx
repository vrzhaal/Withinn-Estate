import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, X } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Reveal } from '@/components/ui/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { formatPrice } from '@/lib/format'
import { coverImage } from '@/components/property/PropertyCard'
import { cursorProps } from '@/lib/cursor'
import { cn } from '@/lib/cn'
import type { Property } from '@/types/property'

/** Bounding box that comfortably contains the Bali portfolio. */
const BOUNDS = { minLat: -8.95, maxLat: -8.4, minLng: 114.95, maxLng: 115.35 }

function project(lat: number, lng: number) {
  const x = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100
  return { x: Math.min(94, Math.max(6, x)), y: Math.min(90, Math.max(8, y)) }
}

/**
 * Mock interactive map (§11). No Mapbox/Google key is configured in this
 * environment, so markers are projected onto a stylised plate — the marker →
 * preview → "View Property" interaction is fully working, and swapping in a real
 * tile layer later only touches this component.
 */
export function PropertyMap({ properties }: { properties: Property[] }) {
  const { t } = useLanguage()
  const [activeId, setActiveId] = useState<number | null>(null)

  const located = useMemo(
    () => properties.filter((p) => p.latitude != null && p.longitude != null),
    [properties],
  )
  const active = located.find((p) => p.id === activeId) ?? null

  return (
    <section id="map" data-scene="shade" className="relative overflow-hidden py-24 md:py-36">
      <div className="shell">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">{t('map.eyebrow')}</span>
          <h2 className="heading-lg mt-5">{t('map.title')}</h2>
          <p className="body-lg mt-5">{t('map.subtitle')}</p>
        </Reveal>

        <Reveal delay={0.12} className="mt-14">
          <div className="relative overflow-hidden rounded-2xl border border-charcoal-900/10 bg-charcoal-950 shadow-premium">
            <div className="relative aspect-[16/11] w-full sm:aspect-[16/9]">
              {/* Stylised plate: contour rings, water body, grid */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#2E2925_0%,#171310_55%,#0F0C0A_100%)]" />
              <svg className="absolute inset-0 h-full w-full" aria-hidden viewBox="0 0 100 60" preserveAspectRatio="none">
                <defs>
                  <pattern id="mapGrid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path d="M5 0 L0 0 0 5" fill="none" stroke="rgba(199,154,91,0.10)" strokeWidth="0.15" />
                  </pattern>
                </defs>
                <rect width="100" height="60" fill="url(#mapGrid)" />
                <path
                  d="M-5 44 C 18 38, 34 47, 52 42 C 70 37, 84 45, 105 40 L105 62 L-5 62 Z"
                  fill="rgba(110,143,155,0.16)"
                  stroke="rgba(143,166,173,0.3)"
                  strokeWidth="0.2"
                />
                <path
                  d="M8 12 C 26 6, 44 18, 62 12 C 78 7, 92 16, 104 11"
                  fill="none"
                  stroke="rgba(199,154,91,0.16)"
                  strokeWidth="0.22"
                />
                <path
                  d="M-2 26 C 20 20, 38 31, 58 25 C 76 20, 90 29, 104 24"
                  fill="none"
                  stroke="rgba(199,154,91,0.12)"
                  strokeWidth="0.22"
                />
              </svg>

              {located.map((property, index) => {
                const { x, y } = project(property.latitude!, property.longitude!)
                const isActive = property.id === activeId
                return (
                  <motion.button
                    key={property.id}
                    type="button"
                    onClick={() => setActiveId(isActive ? null : property.id)}
                    className="absolute z-10 -translate-x-1/2 -translate-y-full"
                    style={{ left: `${x}%`, top: `${y}%` }}
                    initial={{ opacity: 0, y: -14, scale: 0.6 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                    aria-label={property.title}
                    aria-pressed={isActive}
                    {...cursorProps('view', 'Open')}
                  >
                    <span className="relative flex flex-col items-center">
                      {isActive ? (
                        <span className="absolute -inset-3 animate-ping rounded-full bg-bronze-400/30" aria-hidden />
                      ) : null}
                      <span
                        className={cn(
                          'relative flex h-9 w-9 items-center justify-center rounded-full border shadow-premium transition-all duration-500 ease-premium hover:scale-110',
                          isActive
                            ? 'border-bronze-200 bg-bronze-400 text-charcoal-900'
                            : 'border-white/30 bg-charcoal-900/80 text-bronze-300 backdrop-blur-md',
                        )}
                      >
                        <MapPin className="h-4 w-4" />
                      </span>
                      <span className="mt-1 h-3 w-px bg-bronze-400/60" aria-hidden />
                    </span>
                  </motion.button>
                )
              })}

              {/* Marker preview card */}
              <AnimatePresence>
                {active ? (
                  <motion.div
                    key={active.id}
                    className="absolute bottom-4 left-4 right-4 z-20 sm:right-auto sm:w-[340px]"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="relative flex gap-4 overflow-hidden rounded-xl border border-white/12 bg-charcoal-900/85 p-3 backdrop-blur-xl">
                      <img
                        src={coverImage(active)}
                        alt={active.title}
                        loading="lazy"
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1 pr-6">
                        <h3 className="truncate font-display text-lg font-light text-ivory-50">{active.title}</h3>
                        <p className="mt-0.5 truncate text-[11px] text-ivory-200/60">{active.location}</p>
                        <p className="mt-1.5 font-display text-sm text-bronze-300">
                          {formatPrice(active.price, active.currency)}
                        </p>
                        <ButtonLink
                          to={`/properties/${active.slug}`}
                          variant="light"
                          size="sm"
                          className="mt-3 px-4 py-1.5"
                        >
                          {t('map.viewProperty')}
                        </ButtonLink>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveId(null)}
                        aria-label={t('common.close')}
                        className="absolute right-2.5 top-2.5 text-ivory-200/50 transition-colors hover:text-ivory-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-charcoal-400">{t('map.note')}</p>
        </Reveal>
      </div>
    </section>
  )
}
