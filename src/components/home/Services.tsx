import { motion } from 'framer-motion'
import { Building2, ClipboardCheck, Compass, TrendingUp, type LucideIcon } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/ui/Reveal'
import { cursorProps } from '@/lib/cursor'

interface ServiceDef {
  key: string
  Icon: LucideIcon
  index: string
}

const SERVICES: ServiceDef[] = [
  { key: 'sales', Icon: Building2, index: '01' },
  { key: 'management', Icon: ClipboardCheck, index: '02' },
  { key: 'consultation', Icon: Compass, index: '03' },
  { key: 'investment', Icon: TrendingUp, index: '04' },
]

export function Services() {
  const { t } = useLanguage()

  return (
    <section id="services" data-scene="light" className="relative overflow-hidden py-24 md:py-36">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <Reveal>
            <span className="eyebrow">{t('services.eyebrow')}</span>
            <h2 className="heading-lg mt-5 max-w-lg">{t('services.title')}</h2>
          </Reveal>
          <Reveal delay={0.1} direction="left">
            <div className="hairline lg:mb-3" />
          </Reveal>
        </div>

        <StaggerGroup className="mt-16 grid gap-px overflow-hidden rounded-2xl bg-charcoal-900/8 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ key, Icon, index }) => (
            <StaggerItem key={key}>
              <motion.article
                className="group relative flex h-full flex-col justify-between gap-10 bg-ivory-50 p-8 transition-colors duration-700 ease-premium hover:bg-charcoal-950 md:p-9"
                whileHover={{ y: -6 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                {...cursorProps('link')}
              >
                <span
                  className="pointer-events-none absolute inset-0 opacity-0 ring-1 ring-inset ring-bronze-400/50 transition-opacity duration-700 group-hover:opacity-100"
                  aria-hidden
                />

                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-charcoal-900/12 text-charcoal-900 transition-all duration-700 ease-premium group-hover:-translate-y-1 group-hover:border-bronze-400/60 group-hover:bg-bronze-400/10 group-hover:text-bronze-300">
                    <Icon className="h-5 w-5" strokeWidth={1.4} />
                  </span>
                  <span className="text-[10px] font-medium tracking-widest2 text-charcoal-400 transition-colors duration-700 group-hover:text-bronze-400">
                    {index}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-light uppercase tracking-[0.1em] text-charcoal-900 transition-colors duration-700 group-hover:text-ivory-50">
                    {t(`services.items.${key}.title`)}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal-400 transition-colors duration-700 group-hover:text-ivory-200/70">
                    {t(`services.items.${key}.description`)}
                  </p>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  )
}
