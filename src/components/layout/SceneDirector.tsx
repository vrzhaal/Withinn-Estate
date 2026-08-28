import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { setScene, type Scene } from '@/lib/scene'

/** Fallback tone per route, applied immediately on navigation (§26). */
function routeScene(pathname: string): Scene {
  if (pathname === '/') return 'dark'
  if (pathname.startsWith('/properties/')) return 'dark'
  if (pathname.startsWith('/properties')) return 'dusk'
  if (pathname.startsWith('/favorites')) return 'light'
  if (pathname.startsWith('/admin')) return 'light'
  return 'dark'
}

/**
 * Watches every `[data-scene]` section and, whenever a new one crosses the
 * reading line (55% down the viewport), morphs the shared backdrop to that
 * section's tone. A plain rAF-throttled scroll pass is used instead of an
 * IntersectionObserver so route changes never require observer rebuilding.
 */
export function SceneDirector() {
  const location = useLocation()

  useEffect(() => {
    setScene(routeScene(location.pathname))

    let frame = 0
    const measure = () => {
      frame = 0
      const line = window.innerHeight * 0.55
      const sections = document.querySelectorAll<HTMLElement>('[data-scene]')
      let active: Scene | null = null
      for (const section of sections) {
        const rect = section.getBoundingClientRect()
        if (rect.top <= line && rect.bottom > line) {
          active = (section.dataset.scene as Scene) ?? null
          break
        }
      }
      if (active) setScene(active)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    // Let the incoming route paint before the first measurement.
    const timer = window.setTimeout(measure, 60)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.clearTimeout(timer)
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [location.pathname])

  return null
}
