import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Reveal } from '@/components/ui/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { PropertyCard } from '@/components/property/PropertyCard'
import { Skeleton } from '@/components/ui/Spinner'
import { cursorProps } from '@/lib/cursor'
import type { Property } from '@/types/property'

/**
 * Drag / wheel / arrow / swipe carousel with a progress indicator (§9).
 * Implemented on native overflow scrolling so touch swipe and momentum come for
 * free, with pointer-drag layered on for desktop.
 */
export function FeaturedCarousel({ properties, loading }: { properties: Property[]; loading?: boolean }) {
  const { t } = useLanguage()
  const trackRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ startX: 0, startScroll: 0, active: false })

  const updateProgress = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max <= 0 ? 1 : el.scrollLeft / max)
  }, [])

  useEffect(() => {
    updateProgress()
  }, [properties, updateProgress])

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector('article')
    const amount = (card?.clientWidth ?? 380) + 24
    el.scrollBy({ left: amount * direction, behavior: 'smooth' })
  }

  // Vertical wheel becomes horizontal travel while the pointer is over the rail.
  const onWheel = (event: React.WheelEvent) => {
    const el = trackRef.current
    if (!el) return
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    const max = el.scrollWidth - el.clientWidth
    const atStart = el.scrollLeft <= 0 && event.deltaY < 0
    const atEnd = el.scrollLeft >= max - 1 && event.deltaY > 0
    if (atStart || atEnd) return
    event.preventDefault()
    el.scrollLeft += event.deltaY
  }

  const onPointerDown = (event: React.PointerEvent) => {
    const el = trackRef.current
    if (!el || event.pointerType === 'touch') return
    drag.current = { startX: event.clientX, startScroll: el.scrollLeft, active: true }
    setDragging(true)
    el.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const el = trackRef.current
    if (!el || !drag.current.active) return
    el.scrollLeft = drag.current.startScroll - (event.clientX - drag.current.startX)
  }

  const endDrag = (event: React.PointerEvent) => {
    const el = trackRef.current
    drag.current.active = false
    setDragging(false)
    if (el?.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
  }

  return (
    <section id="featured" data-scene="dusk" className="relative overflow-hidden py-24 md:py-36">
      <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />
      <div
        className="pointer-events-none absolute -left-32 top-1/3 h-[380px] w-[380px] rounded-full bg-bronze-400/8 blur-[130px]"
        aria-hidden
      />

      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <span className="eyebrow text-bronze-400">{t('featured.eyebrow')}</span>
            <h2 className="heading-lg mt-5 text-ivory-50">{t('featured.title')}</h2>
          </Reveal>

          <Reveal delay={0.1} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-ivory-50 transition-all duration-500 ease-premium hover:border-bronze-300 hover:bg-bronze-400 hover:text-charcoal-900"
              {...cursorProps('link')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-ivory-50 transition-all duration-500 ease-premium hover:border-bronze-300 hover:bg-bronze-400 hover:text-charcoal-900"
              {...cursorProps('link')}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </Reveal>
        </div>
      </div>

      <div className="relative mt-14">
        <div
          ref={trackRef}
          onScroll={updateProgress}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:px-10 lg:px-16 ${
            dragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
          {...cursorProps('drag', 'Drag')}
        >
          {loading
            ? Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="aspect-[3/4] w-[80vw] shrink-0 snap-start sm:w-[420px]" />
              ))
            : properties.map((property) => (
                <div key={property.id} className="snap-start">
                  <PropertyCard property={property} variant="carousel" />
                </div>
              ))}
        </div>

        {/* Progress indicator */}
        <div className="shell mt-8 flex items-center gap-6">
          <div className="h-px flex-1 bg-white/12">
            <motion.div
              className="h-full origin-left bg-bronze-400"
              style={{ scaleX: Math.max(0.06, progress) }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <ButtonLink to="/properties" variant="light" size="sm">
            {t('featured.viewAll')}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
