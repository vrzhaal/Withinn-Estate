import { useEffect } from 'react'
import Lenis from 'lenis'
import { usePrefersReducedMotion } from './useMediaQuery'

let instance: Lenis | null = null

export function getLenis(): Lenis | null {
  return instance
}

/** Mounts a single global Lenis instance and keeps it in sync with route changes. */
export function useSmoothScroll(enabled = true): void {
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) return

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })
    instance = lenis

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      instance = null
    }
  }, [enabled, reduced])
}

export function scrollToTop(immediate = true): void {
  if (instance) {
    instance.scrollTo(0, { immediate })
  } else {
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
  }
}

export function scrollToSection(hash: string): void {
  const el = document.querySelector(hash)
  if (!el) return
  if (instance) {
    instance.scrollTo(el as HTMLElement, { offset: -80 })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function lockScroll(locked: boolean): void {
  if (instance) {
    if (locked) instance.stop()
    else instance.start()
  }
  document.body.style.overflow = locked ? 'hidden' : ''
}
