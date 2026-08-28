import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

/**
 * Route change transition: a charcoal curtain wipes in with the wordmark, then
 * lifts to reveal the new page (§26). Kept under 900ms end to end.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation()
  const reduced = usePrefersReducedMotion()
  const [curtainKey, setCurtainKey] = useState<string | null>(null)
  const [firstRender, setFirstRender] = useState(true)

  useEffect(() => {
    if (firstRender) {
      setFirstRender(false)
      return
    }
    if (reduced) return
    setCurtainKey(location.pathname)
    const timer = window.setTimeout(() => setCurtainKey(null), 780)
    return () => window.clearTimeout(timer)
    // Only the pathname should retrigger the curtain — query changes are in-page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <>
      <AnimatePresence>
        {curtainKey ? (
          <motion.div
            key={curtainKey}
            className="pointer-events-none fixed inset-0 z-[250] flex items-center justify-center bg-charcoal-950"
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.span
              className="font-display text-sm uppercase tracking-widest2 text-bronze-300"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, delay: 0.16 }}
            >
              Property Agency &amp; Management
            </motion.span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={reduced ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.42, ease: 'easeOut', delay: reduced ? 0 : 0.16 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  )
}
