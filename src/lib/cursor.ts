export type CursorVariant = 'default' | 'link' | 'view' | 'drag' | 'zoom'

/**
 * Spread onto any element that should change the custom cursor (§25).
 * `CustomCursor` reads these attributes via event delegation, so no context or
 * per-element handlers are needed.
 */
export function cursorProps(variant: CursorVariant, label?: string) {
  return {
    'data-cursor': variant,
    ...(label ? { 'data-cursor-label': label } : {}),
  }
}
