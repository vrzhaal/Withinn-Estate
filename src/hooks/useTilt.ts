import { useCallback, useRef, useState } from 'react'
import { useIsDesktop } from './useMediaQuery'

interface TiltState {
  rotateX: number
  rotateY: number
}

/** Subtle 3D tilt for property cards (§5). Disabled on touch devices. */
export function useTilt(maxDeg = 7) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 })
  const isDesktop = useIsDesktop()

  const onMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!isDesktop || !ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      setTilt({ rotateX: -py * maxDeg * 2, rotateY: px * maxDeg * 2 })
    },
    [isDesktop, maxDeg],
  )

  const onMouseLeave = useCallback(() => setTilt({ rotateX: 0, rotateY: 0 }), [])

  return { ref, tilt, onMouseMove, onMouseLeave, enabled: isDesktop }
}
