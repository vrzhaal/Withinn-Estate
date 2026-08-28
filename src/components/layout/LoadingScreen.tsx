import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

const SESSION_KEY = 'pam.introSeen'

/**
 * First-visit intro: wordmark plus a progress rule, then a curtain lift that
 * hands over to the hero (§27). Shown once per browser session only, so it never
 * gets in the way of ordinary navigation.
 */
export function LoadingScreen({ onDone }: { onDone?: () => void }) {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.sessionStorage.getItem(SESSION_KEY) !== '1'
  })
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!active) {
      onDone?.()
      return
    }
    if (reduced) {
      window.sessionStorage.setItem(SESSION_KEY, '1')
      setActive(false)
      onDone?.()
      return
    }

    document.body.style.overflow = 'hidden'
    const started = performance.now()
    const duration = 1500
    let frame = 0

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - started) / duration)
      setProgress(Math.round(ratio * 100))
      if (ratio < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        window.sessionStorage.setItem(SESSION_KEY, '1')
        window.setTimeout(() => {
          setActive(false)
          document.body.style.overflow = ''
          onDone?.()
        }, 320)
      }
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = ''
    }
  }, [active, reduced, onDone])

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          className="fixed inset-0 z-[400] flex flex-col items-center justify-center bg-charcoal-950"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="absolute inset-0 bg-grain opacity-[0.06]" aria-hidden />

          <motion.div
            className="relative flex flex-col items-center gap-6 px-6 text-center"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-[10px] uppercase tracking-widest2 text-bronze-400">Est. 2015 — Bali, Indonesia</span>
            <h1 className="font-display text-[clamp(1.6rem,4.4vw,3rem)] font-light leading-tight tracking-[0.14em] text-ivory-50">
              PROPERTY AGENCY
              <span className="mt-1 block text-bronze-300">&amp; MANAGEMENT</span>
            </h1>

            <div className="mt-4 h-px w-[min(58vw,320px)] overflow-hidden bg-white/15">
              <motion.div className="h-full bg-bronze-400" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[10px] font-medium tabular-nums tracking-[0.3em] text-ivory-200/60">
              {String(progress).padStart(3, '0')}
            </span>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
