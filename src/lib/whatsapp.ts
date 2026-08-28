/**
 * Single source of truth for WhatsApp deep links (§12). The number itself lives
 * in the `settings` table (editable from the admin console) with an optional
 * per-property override — it is never hardcoded in a component.
 */

/** Normalises a human-typed Indonesian number to wa.me digits (08.. -> 628..). */
export function toWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '')
  return digits.replace(/^0/, '62')
}

export function buildWhatsAppLink(number: string, message: string): string {
  const digits = toWhatsAppDigits(number || '62811111222')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
