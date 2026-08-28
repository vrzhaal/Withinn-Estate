import { motion, useScroll, useSpring } from 'framer-motion'

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })

  return (
    <motion.div
      aria-hidden
      className="fixed left-0 top-0 z-[210] h-[2px] w-full origin-left bg-bronze-400"
      style={{ scaleX }}
    />
  )
}
