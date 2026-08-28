import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Reveal, TextReveal } from '@/components/ui/Reveal'
import { useCountUp } from '@/hooks/useCountUp'

interface Stat {
  key: string
  value: number
  suffix: string
}

const STATS: Stat[] = [
  { key: 'experience', value: 10, suffix: '+' },
  { key: 'properties', value: 120, suffix: '+' },
  { key: 'clients', value: 85, suffix: '+' },
  { key: 'support', value: 24, suffix: '/7' },
]

const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80'

function StatCard({ stat, active, delay }: { stat: Stat; active: boolean; delay: number }) {
  const { t } = useLanguage()
  const value = useCountUp(stat.value, { start: active, duration: 1900 })

  return (
    <motion.div
      className="border-t border-charcoal-900/12 pt-5"
      initial={{ opacity: 0, y: 22 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="block font-display text-[clamp(2.2rem,4vw,3.4rem)] font-light leading-none text-charcoal-900">
        {value}
        <span className="text-bronze-400">{stat.suffix}</span>
      </span>
      <span className="mt-2.5 block text-[10px] uppercase tracking-widest2 text-charcoal-400">
        {t(`about.stats.${stat.key}`)}
      </span>
    </motion.div>
  )
}

export function About() {
  const { t } = useLanguage()
  const statsRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(statsRef, { once: true, margin: '-15% 0px' })

  const { scrollYProgress } = useScroll({ target: imageRef, offset: ['start end', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section id="about" data-scene="light" className="relative overflow-hidden py-24 md:py-36">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <div>
            <Reveal>
              <span className="eyebrow">{t('about.eyebrow')}</span>
            </Reveal>

            <h2 className="heading-xl mt-6 uppercase">
              <TextReveal text={t('about.title')} delay={0.1} />
            </h2>

            <Reveal delay={0.25}>
              <p className="body-lg mt-8 max-w-xl">{t('about.body')}</p>
            </Reveal>

            <div ref={statsRef} className="mt-14 grid grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-6">
              {STATS.map((stat, index) => (
                <StatCard key={stat.key} stat={stat} active={inView} delay={index * 0.1} />
              ))}
            </div>
          </div>

          {/* Image reveal + parallax */}
          <Reveal direction="left" delay={0.15}>
            <div ref={imageRef} className="relative">
              <motion.div
                className="relative aspect-[4/5] overflow-hidden rounded-2xl"
                initial={{ clipPath: 'inset(14% 14% 14% 14% round 16px)' }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.img
                  src={ABOUT_IMAGE}
                  alt="Modern architectural residence"
                  loading="lazy"
                  className="h-[116%] w-full object-cover"
                  style={{ y: imageY }}
                />
              </motion.div>

              <div className="absolute -bottom-6 -left-6 hidden max-w-[220px] rounded-2xl bg-charcoal-950 p-6 text-ivory-50 shadow-premium sm:block">
                <span className="font-display text-3xl font-light text-bronze-300">Est. 2015</span>
                <p className="mt-2 text-[11px] leading-relaxed text-ivory-200/60">
                  Independent, owner-operated, and answerable only to our clients.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
