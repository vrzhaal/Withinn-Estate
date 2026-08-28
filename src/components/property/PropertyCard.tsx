import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, BedDouble, Bath, Maximize, MapPin, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { cursorProps } from '@/lib/cursor'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useFavorites } from '@/context/FavoritesProvider'
import { useTilt } from '@/hooks/useTilt'
import { formatArea, formatPrice } from '@/lib/format'
import { StatusBadge } from '@/components/ui/Badge'
import type { Property } from '@/types/property'

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'

export function coverImage(property: Property): string {
  const featured = property.images.find((img) => img.isFeatured)
  return featured?.imageUrl ?? property.images[0]?.imageUrl ?? PLACEHOLDER
}

interface PropertyCardProps {
  property: Property
  className?: string
  /** Carousel cards are fixed-width; grid cards fill their column. */
  variant?: 'grid' | 'carousel'
}

export function PropertyCard({ property, className, variant = 'grid' }: PropertyCardProps) {
  const { t } = useLanguage()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { ref, tilt, onMouseMove, onMouseLeave, enabled } = useTilt(4)

  const favorite = isFavorite(property.id)

  return (
    <motion.article
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={cn(
        'group relative',
        variant === 'carousel' ? 'w-[80vw] shrink-0 sm:w-[420px]' : 'w-full',
        className,
      )}
      style={{ perspective: 1200 }}
    >
      <motion.div
        className="relative overflow-hidden rounded-2xl bg-charcoal-900"
        animate={enabled ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY } : { rotateX: 0, rotateY: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 18 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <Link
          to={`/properties/${property.slug}`}
          className="block"
          aria-label={property.title}
          {...cursorProps('view', t('common.viewDetails'))}
        >
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/4]">
            <img
              src={coverImage(property)}
              alt={property.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[1100ms] ease-premium group-hover:scale-[1.09]"
            />

            {/* Overlay gradient — deepens on hover */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-charcoal-950/90 via-charcoal-950/15 to-charcoal-950/10 transition-opacity duration-700 group-hover:from-charcoal-950/95"
              aria-hidden
            />

            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <StatusBadge status={property.status} />
              {property.featured && property.status !== 'featured' ? (
                <StatusBadge status="featured" />
              ) : null}
            </div>

            {/* Content — the meta row slides up into view on hover */}
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
              <span className="text-[10px] uppercase tracking-widest2 text-bronze-300">
                {t(`propertyTypes.${property.propertyType}`)}
              </span>
              <h3 className="mt-2 font-display text-2xl font-light leading-tight text-ivory-50">
                {property.title}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ivory-200/70">
                <MapPin className="h-3 w-3 shrink-0 text-bronze-400" />
                {property.location}
              </p>

              <div className="mt-4 flex items-end justify-between gap-4">
                <span className="font-display text-lg text-bronze-300">
                  {formatPrice(property.price, property.currency)}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-ivory-50 transition-all duration-500 ease-premium group-hover:border-bronze-300 group-hover:bg-bronze-400 group-hover:text-charcoal-900">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="grid max-h-0 grid-cols-3 gap-3 overflow-hidden border-white/12 opacity-0 transition-all duration-700 ease-premium group-hover:mt-4 group-hover:max-h-24 group-hover:border-t group-hover:pt-4 group-hover:opacity-100">
                <Meta icon={<BedDouble className="h-3.5 w-3.5" />} value={`${property.bedrooms}`} label={t('propertyDetail.bedrooms')} />
                <Meta icon={<Bath className="h-3.5 w-3.5" />} value={`${property.bathrooms}`} label={t('propertyDetail.bathrooms')} />
                <Meta
                  icon={<Maximize className="h-3.5 w-3.5" />}
                  value={formatArea(property.buildingSize)}
                  label={t('propertyDetail.buildingSize')}
                />
              </div>
            </div>
          </div>
        </Link>

        {/* Floating favourite button */}
        <button
          type="button"
          onClick={() => toggleFavorite(property.id)}
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={favorite}
          className={cn(
            'absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-500 ease-premium hover:scale-110',
            favorite
              ? 'border-bronze-300 bg-bronze-400 text-charcoal-900'
              : 'border-white/25 bg-charcoal-900/40 text-ivory-50 hover:border-bronze-300 hover:text-bronze-300',
          )}
          {...cursorProps('link')}
        >
          <Heart className={cn('h-4 w-4 transition-transform', favorite && 'fill-current')} />
        </button>
      </motion.div>
    </motion.article>
  )
}

function Meta({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <span className="flex flex-col gap-1 text-ivory-200/80">
      <span className="flex items-center gap-1.5 text-xs font-medium text-ivory-50">
        <span className="text-bronze-400">{icon}</span>
        {value}
      </span>
      <span className="text-[9px] uppercase tracking-[0.14em] text-ivory-200/50">{label}</span>
    </span>
  )
}
