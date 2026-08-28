import { motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import { useSettings } from '@/context/SettingsProvider'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { cursorProps } from '@/lib/cursor'

/**
 * Floating WhatsApp action. The number comes from Settings — the single place it
 * is configured (§12), never hardcoded per page.
 */
export function WhatsAppFab() {
  const { settings } = useSettings()
  const { t } = useLanguage()

  const href = buildWhatsAppLink(
    settings.whatsapp,
    `Hello ${settings.companyName}, I would like to know more about your properties.`,
  )

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('contact.form.whatsappCta')}
      className="group fixed bottom-6 right-6 z-[215] flex items-center gap-0 overflow-hidden rounded-full bg-[#1FA855] py-3.5 pl-4 pr-4 text-white shadow-premium transition-[padding] duration-500 ease-premium hover:pr-6 md:bottom-8 md:right-8"
      initial={{ opacity: 0, scale: 0.7, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      {...cursorProps('link')}
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#1FA855]/30" aria-hidden />
      <MessageCircle className="relative h-5 w-5 shrink-0" />
      <span className="relative max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] transition-all duration-500 ease-premium group-hover:ml-2.5 group-hover:max-w-[180px]">
        WhatsApp
      </span>
    </motion.a>
  )
}
