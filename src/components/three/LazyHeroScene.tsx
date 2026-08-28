import { Suspense, lazy, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useWebGLSupport } from '@/hooks/useWebGLSupport'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

// Three.js is code-split out of the main bundle and only requested here (§33).
const HeroCanvas = lazy(() => import('./HeroCanvas'))

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80'

function PremiumFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative h-[62%] w-[74%] max-w-[520px] overflow-hidden rounded-2xl border border-white/12 shadow-premium">
        <img
          src={FALLBACK_IMAGE}
          alt="Contemporary villa architecture"
          loading="lazy"
          className="h-full w-full animate-float object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 via-transparent to-transparent" />
      </div>
    </div>
  )
}

/**
 * Mounts the 3D scene only when: WebGL exists, motion isn't reduced, and the
 * viewport is wide enough to be worth the GPU. Everything else gets a still that
 * still reads as premium (§7).
 */
export function LazyHeroScene() {
  const webgl = useWebGLSupport()
  const reduced = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)
  const [wideEnough, setWideEnough] = useState(false)

  useEffect(() => {
    setWideEnough(window.innerWidth >= 768)
    // Defer past the hero's entrance animation so the two never compete for frames.
    const timer = window.setTimeout(() => setReady(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  if (webgl === null) return null
  if (!webgl || reduced || !wideEnough) return <PremiumFallback />
  if (!ready) return null

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: 'easeOut' }}
    >
      <Suspense fallback={<PremiumFallback />}>
        <HeroCanvas />
      </Suspense>
    </motion.div>
  )
}
