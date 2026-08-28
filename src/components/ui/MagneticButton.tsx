import { useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { cursorProps } from '@/lib/cursor'

interface MagneticProps {
  children: ReactNode
  className?: string
  strength?: number
}

/** Magnetic hover — the element drifts toward the pointer (§24). */
export function Magnetic({ children, className, strength = 0.28 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const isDesktop = useIsDesktop()

  return (
    <motion.div
      ref={ref}
      className={cn('inline-block', className)}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 180, damping: 16, mass: 0.4 }}
      onMouseMove={(event) => {
        if (!isDesktop || !ref.current) return
        const rect = ref.current.getBoundingClientRect()
        setOffset({
          x: (event.clientX - (rect.left + rect.width / 2)) * strength,
          y: (event.clientY - (rect.top + rect.height / 2)) * strength,
        })
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      {...cursorProps('link')}
    >
      {children}
    </motion.div>
  )
}
