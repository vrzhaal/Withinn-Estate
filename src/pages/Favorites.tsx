import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { HeartOff } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useFavorites } from '@/context/FavoritesProvider'
import { useProperties } from '@/hooks/useProperties'
import { useSeo } from '@/hooks/useSeo'
import { PropertyCard } from '@/components/property/PropertyCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Spinner'

export default function Favorites() {
  const { t } = useLanguage()
  const { favorites, clearFavorites } = useFavorites()
  const { properties, loading } = useProperties({ publicOnly: true })

  useSeo({ title: `${t('nav.favorites')} — Property Agency & Management`, canonicalPath: '/favorites' })

  const saved = useMemo(() => properties.filter((p) => favorites.includes(p.id)), [properties, favorites])

  return (
    <div data-scene="light" className="pb-28 pt-36 md:pt-44">
      <div className="shell">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="eyebrow">{t('nav.favorites')}</span>
          <h1 className="heading-lg mt-5">{t('nav.favorites')}</h1>
          {saved.length > 0 ? (
            <div className="mt-6 flex items-center gap-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-charcoal-400">
                {t('properties.resultsCount', { count: saved.length })}
              </p>
              <button
                type="button"
                onClick={clearFavorites}
                className="text-[11px] uppercase tracking-[0.16em] text-charcoal-400 underline decoration-charcoal-900/20 underline-offset-4 transition-colors hover:text-bronze-500"
              >
                {t('common.delete')}
              </button>
            </div>
          ) : null}
        </motion.div>

        <div className="mt-14">
          {loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="aspect-[3/4] w-full" />
              ))}
            </div>
          ) : saved.length === 0 ? (
            <EmptyState
              icon={<HeartOff className="h-6 w-6" />}
              title={t('nav.favorites')}
              body={t('errorStates.noPropertiesBody')}
              action={<ButtonLink to="/properties">{t('hero.explore')}</ButtonLink>}
            />
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
