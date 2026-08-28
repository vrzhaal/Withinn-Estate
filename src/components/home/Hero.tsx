import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { ButtonLink } from '@/components/ui/Button'
import { Magnetic } from '@/components/ui/MagneticButton'
import { LazyHeroScene } from '@/components/three/LazyHeroScene'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { scrollToSection } from '@/hooks/useLenis'
import { cursorProps } from '@/lib/cursor'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2400&q=80'

const TITLE_LINES = ['PROPERTY AGENCY', '& MANAGEMENT']

export function Hero() {
  const { t } = useLanguage()
  const isDesktop = useIsDesktop()
  const sectionRef = useRef<HTMLElement>(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  // Parallax: the plate drifts slower than the content above it.
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.14])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-38%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  useEffect(() => {
    if (!isDesktop) return
    const onMove = (event: PointerEvent) => {
      setMouse({
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [isDesktop])

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-scene="dark"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal-950"
    >
      {/* Cinematic plate: slow drift + scroll parallax + mouse parallax */}
      <motion.div className="absolute inset-0" style={{ y: bgY, scale: bgScale }}>
        <motion.img
          src={HERO_IMAGE}
          alt=""
          aria-hidden
          fetchPriority="high"
          className="h-full w-full object-cover"
          animate={{ scale: [1.06, 1.16, 1.06], x: ['0%', '-1.6%', '0%'] }}
          transition={{ duration: 34, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            translateX: mouse.x * -14,
            translateY: mouse.y * -10,
          }}
        />
      </motion.div>

      {/* Dark overlay stack — keeps the type legible over any photo */}
      <div className="absolute inset-0 bg-charcoal-950/55" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-b from-charcoal-950/85 via-charcoal-950/35 to-charcoal-950/95"
        aria-hidden
      />
      <div className="absolute inset-0 bg-grain opacity-[0.055]" aria-hidden />

      {/* Floating 3D architectural object (§3 / §7) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block xl:w-[48%]">
        <LazyHeroScene />
        <motion.div
          className="absolute bottom-24 right-10 z-10 max-w-[240px] text-right"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 2.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="mb-3 ml-auto block h-px w-16 bg-bronze-400/70" aria-hidden />
          <p className="text-[10px] uppercase leading-relaxed tracking-[0.18em] text-ivory-200/60">
            {t('hero.modelCaption')}
          </p>
        </motion.div>
      </div>

      {/* Coordinate rail on the left edge */}
      <motion.div
        className="pointer-events-none absolute bottom-40 left-7 z-10 hidden origin-bottom-left -rotate-90 items-center gap-4 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.9 }}
        aria-hidden
      >
        <span className="h-px w-14 bg-bronze-400/60" />
        <span className="whitespace-nowrap text-[9px] uppercase tracking-widest2 text-ivory-200/50">
          {t('hero.coordinates')}
        </span>
      </motion.div>

      <motion.div
        className="shell relative z-10 grid w-full items-center gap-12 pb-28 pt-32 lg:grid-cols-[1.05fr_0.95fr] lg:pb-32"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-2xl">
          <motion.span
            className="eyebrow block text-bronze-300"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            Bali · Jakarta · Indonesia
          </motion.span>

          <h1 className="mt-6 font-display text-[clamp(2.3rem,7.2vw,5.6rem)] font-light uppercase leading-[0.98] tracking-[0.02em] text-ivory-50">
            {TITLE_LINES.map((line, lineIndex) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className={line.startsWith('&') ? 'inline-block text-bronze-300' : 'inline-block'}
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{
                    duration: 1.15,
                    delay: 0.45 + lineIndex * 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-8 max-w-xl font-display text-[clamp(1.05rem,2.1vw,1.6rem)] font-light italic leading-snug text-ivory-200/85"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            className="mt-11 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <Magnetic>
              <ButtonLink
                to="/properties"
                variant="light"
                size="lg"
                className="border-bronze-300/70 bg-bronze-400 text-charcoal-900 hover:bg-ivory-50"
                icon={<ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-premium group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
              >
                {t('hero.explore')}
              </ButtonLink>
            </Magnetic>

            <Magnetic>
              <button
                type="button"
                onClick={() => scrollToSection('#contact')}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/35 px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-ivory-50 backdrop-blur-sm transition-all duration-500 ease-premium hover:border-ivory-50 hover:bg-ivory-50 hover:text-charcoal-900"
                {...cursorProps('link')}
              >
                {t('hero.contact')}
              </button>
            </Magnetic>
          </motion.div>
        </div>

        <div aria-hidden className="hidden lg:block" />
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        type="button"
        onClick={() => scrollToSection('#services')}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-ivory-200/70 transition-colors duration-400 hover:text-bronze-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        aria-label={t('hero.scroll')}
        {...cursorProps('link')}
      >
        <span className="text-[9px] uppercase tracking-widest2">{t('hero.scroll')}</span>
        <span className="relative h-12 w-px overflow-hidden bg-white/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-4 bg-bronze-400"
            animate={{ y: [-16, 48] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
        <ArrowDown className="h-3 w-3" />
      </motion.button>
    </section>
  )
}
