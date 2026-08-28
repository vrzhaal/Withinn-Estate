import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { lockScroll } from '@/hooks/useLenis'
import { cn } from '@/lib/cn'
import type { PropertyImage } from '@/types/property'

interface LightboxProps {
  images: PropertyImage[]
  index: number | null
  onClose: () => void
  onNavigate: (index: number) => void
  title: string
}

/**
 * Fullscreen gallery: arrow-key navigation, Escape to close, click-to-zoom, and
 * touch swipe (§6).
 */
export function Lightbox({ images, index, onClose, onNavigate, title }: LightboxProps) {
  const open = index !== null
  const [zoomed, setZoomed] = useState(false)
  const touchStart = useRef<number | null>(null)

  const go = useCallback(
    (delta: number) => {
      if (index === null || images.length === 0) return
      const next = (index + delta + images.length) % images.length
      setZoomed(false)
      onNavigate(next)
    },
    [index, images.length, onNavigate],
  )

  useEffect(() => {
    if (!open) return
    lockScroll(true)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
      if (event.key === ' ') {
        event.preventDefault()
        setZoomed((z) => !z)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
    }
  }, [open, onClose, go])

  const current = index !== null ? images[index] : null

  return (
    <AnimatePresence>
      {open && current ? (
        <motion.div
          className="fixed inset-0 z-[280] flex flex-col bg-charcoal-950/97"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — gallery`}
        >
          <div className="flex items-center justify-between gap-4 px-6 py-5 md:px-10">
            <span className="text-[11px] uppercase tracking-[0.18em] text-ivory-200/60">
              {String(index! + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-ivory-50 transition-colors hover:border-bronze-300 hover:text-bronze-300"
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close gallery"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-ivory-50 transition-colors hover:border-bronze-300 hover:text-bronze-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 md:px-16"
            onTouchStart={(event) => {
              touchStart.current = event.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              if (touchStart.current === null) return
              const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current
              if (Math.abs(delta) > 48) go(delta < 0 ? 1 : -1)
              touchStart.current = null
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={current.id}
                src={current.imageUrl}
                alt={`${title} — image ${index! + 1}`}
                className={cn(
                  'max-h-full max-w-full select-none object-contain transition-transform duration-500 ease-premium',
                  zoomed ? 'scale-[1.7] cursor-zoom-out' : 'cursor-zoom-in',
                )}
                onClick={() => setZoomed((z) => !z)}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                draggable={false}
              />
            </AnimatePresence>

            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-charcoal-900/40 text-ivory-50 backdrop-blur-md transition-all hover:border-bronze-300 hover:text-bronze-300 md:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className="absolute right-2 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-charcoal-900/40 text-ivory-50 backdrop-blur-md transition-all hover:border-bronze-300 hover:text-bronze-300 md:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-6 py-5 md:px-10">
            {images.map((image, i) => (
              <button
                key={image.id}
                type="button"
                onClick={() => {
                  setZoomed(false)
                  onNavigate(i)
                }}
                aria-label={`Show image ${i + 1}`}
                className={cn(
                  'h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 transition-all duration-400',
                  i === index ? 'border-bronze-400 opacity-100' : 'border-transparent opacity-45 hover:opacity-80',
                )}
              >
                <img src={image.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
