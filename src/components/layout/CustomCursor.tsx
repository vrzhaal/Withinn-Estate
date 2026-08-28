import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useIsDesktop, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CursorVariant } from '@/lib/cursor'

const SIZES: Record<CursorVariant, number> = {
  default: 12,
  link: 46,
  view: 84,
  drag: 84,
  zoom: 64,
}

/**
 * Minimal two-part cursor: a small dot plus a lagging ring that grows and can
 * carry a label. Reads `data-cursor` / `data-cursor-label` via delegation so any
 * element can opt in with `cursorProps()` (§25). Desktop pointer-fine only.
 */
export function CustomCursor() {
  const isDesktop = useIsDesktop()
  const reduced = usePrefersReducedMotion()
  const enabled = isDesktop && !reduced

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 240, damping: 24, mass: 0.5 })
  const ringY = useSpring(y, { stiffness: 240, damping: 24, mass: 0.5 })

  const [variant, setVariant] = useState<CursorVariant>('default')
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    if (!enabled) return

    document.body.classList.add('cursor-none-desktop')

    const onMove = (event: MouseEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)

      const target = event.target as HTMLElement | null
      const holder = target?.closest<HTMLElement>('[data-cursor]')
      if (holder) {
        setVariant((holder.dataset.cursor as CursorVariant) ?? 'default')
        setLabel(holder.dataset.cursorLabel ?? '')
        return
      }
      const interactive = target?.closest('a, button, input, select, textarea, [role="button"]')
      setVariant(interactive ? 'link' : 'default')
      setLabel('')
    }

    const onLeave = () => setVisible(false)
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)

    return () => {
      document.body.classList.remove('cursor-none-desktop')
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = SIZES[variant]
  const showLabel = Boolean(label) && (variant === 'view' || variant === 'drag' || variant === 'zoom')

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[300] rounded-full bg-bronze-400 mix-blend-difference"
        style={{ x, y, width: 6, height: 6, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible && variant === 'default' ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[299] flex items-center justify-center rounded-full border border-bronze-400/70 backdrop-blur-[2px]"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.86 : 1,
          backgroundColor: showLabel ? 'rgba(199,154,91,0.92)' : 'rgba(199,154,91,0.10)',
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {showLabel ? (
          <span className="select-none text-[9px] font-semibold uppercase tracking-[0.16em] text-charcoal-900">
            {label}
          </span>
        ) : null}
      </motion.div>
    </>
  )
}
