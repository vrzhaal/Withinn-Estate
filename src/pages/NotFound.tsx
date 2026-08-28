import { motion } from 'framer-motion'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { ButtonLink } from '@/components/ui/Button'
import { useSeo } from '@/hooks/useSeo'

export default function NotFound() {
  const { t } = useLanguage()
  useSeo({ title: `404 — ${t('errorStates.notFoundTitle')}` })

  return (
    <div data-scene="dusk" className="relative flex min-h-[80vh] items-center overflow-hidden">
      <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-bronze-400/10 blur-[130px]"
        aria-hidden
      />
      <div className="shell relative text-center">
        <motion.span
          className="block font-display text-[clamp(6rem,18vw,14rem)] font-light leading-none text-ivory-50/12"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          404
        </motion.span>
        <motion.h1
          className="heading-lg -mt-8 text-ivory-50 md:-mt-14"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          {t('errorStates.notFoundTitle')}
        </motion.h1>
        <motion.p
          className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-ivory-200/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {t('errorStates.notFoundBody')}
        </motion.p>
        <motion.div
          className="mt-10 flex flex-wrap justify-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42 }}
        >
          <ButtonLink to="/" variant="light" className="border-bronze-300/70 bg-bronze-400 text-charcoal-900 hover:bg-ivory-50">
            {t('common.backHome')}
          </ButtonLink>
          <ButtonLink to="/properties" variant="light">
            {t('nav.properties')}
          </ButtonLink>
        </motion.div>
      </div>
    </div>
  )
}
