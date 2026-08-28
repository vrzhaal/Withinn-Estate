import { useSyncExternalStore } from 'react'
import { SCENES, getScene, subscribeScene, type Scene } from '@/lib/scene'

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const SCENE_KEYS = Object.keys(SCENES) as Scene[]

/**
 * The single, fixed background layer the whole public site sits on. It never
 * scrolls — it *morphs*: the base wash transitions its colour, and every
 * scene's glow stack is pre-rendered and crossfaded by opacity (gradients
 * themselves cannot be transitioned), so section and route changes read as one
 * continuous change of atmosphere.
 */
export function SceneBackdrop() {
  const scene = useSyncExternalStore(subscribeScene, getScene, getScene)
  const palette = SCENES[scene]

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: palette.bg,
          transition: `background-color 1100ms ${EASE}`,
        }}
      />

      {SCENE_KEYS.map((key) => (
        <div
          key={key}
          className="absolute inset-0"
          style={{
            opacity: key === scene ? 1 : 0,
            transition: `opacity 1100ms ${EASE}`,
            willChange: 'opacity',
          }}
        >
          <div className="absolute inset-0" style={{ backgroundImage: SCENES[key].glowA }} />
          <div className="absolute inset-0" style={{ backgroundImage: SCENES[key].glowB }} />
        </div>
      ))}

      <div
        className="absolute inset-0 bg-grain"
        style={{ opacity: palette.grain, transition: `opacity 1100ms ${EASE}` }}
      />
    </div>
  )
}
