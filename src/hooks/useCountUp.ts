import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from './useMediaQuery'

interface Options {
  duration?: number
  /** Start the animation only once the element enters the viewport. */
  start?: boolean
}

/** Eased count-up used by the About statistics and the admin dashboard KPI cards. */
export function useCountUp(target: number, { duration = 1800, start = true }: Options = {}): number {
  const [value, setValue] = useState(0)
  const reduced = usePrefersReducedMotion()
  const frameRef = useRef(0)

  useEffect(() => {
    if (!start) return
    if (reduced) {
      setValue(target)
      return
    }

    const begin = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - begin) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) frameRef.current = requestAnimationFrame(tick)
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration, start, reduced])

  return value
}
