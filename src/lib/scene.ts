/**
 * Scene system: every public section declares a `data-scene` tone, and a fixed
 * backdrop behind the whole app crossfades between tones as sections scroll
 * through the viewport — and again on every route change. Sections themselves
 * are transparent, so the page "atmosphere" is one continuous, morphing layer
 * instead of hard-edged blocks.
 */

export type Scene = 'dark' | 'light' | 'shade' | 'dusk'

export interface ScenePalette {
  /** Base wash. */
  bg: string
  /** Radial glow, top area. */
  glowA: string
  /** Radial glow, lower area. */
  glowB: string
  /** 0–1 grain strength. */
  grain: number
}

export const SCENES: Record<Scene, ScenePalette> = {
  dark: {
    bg: '#14100D',
    glowA: 'radial-gradient(52% 46% at 78% 12%, rgba(199,154,91,0.16), transparent 70%)',
    glowB: 'radial-gradient(46% 42% at 12% 88%, rgba(74,52,42,0.35), transparent 72%)',
    grain: 0.05,
  },
  light: {
    bg: '#F6F2EA',
    glowA: 'radial-gradient(50% 44% at 84% 8%, rgba(199,154,91,0.13), transparent 70%)',
    glowB: 'radial-gradient(48% 40% at 6% 92%, rgba(237,230,214,0.9), transparent 72%)',
    grain: 0.035,
  },
  shade: {
    bg: '#EDE6D6',
    glowA: 'radial-gradient(54% 46% at 16% 10%, rgba(199,154,91,0.18), transparent 70%)',
    glowB: 'radial-gradient(50% 44% at 88% 90%, rgba(246,242,234,0.85), transparent 72%)',
    grain: 0.04,
  },
  dusk: {
    bg: '#221A14',
    glowA: 'radial-gradient(56% 48% at 22% 14%, rgba(199,154,91,0.2), transparent 70%)',
    glowB: 'radial-gradient(48% 44% at 84% 86%, rgba(48,31,24,0.75), transparent 72%)',
    grain: 0.055,
  },
}

type Listener = (scene: Scene) => void

let current: Scene = 'dark'
const listeners = new Set<Listener>()

export function getScene(): Scene {
  return current
}

export function setScene(next: Scene): void {
  if (next === current) return
  current = next
  for (const listener of listeners) listener(next)
}

export function subscribeScene(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
