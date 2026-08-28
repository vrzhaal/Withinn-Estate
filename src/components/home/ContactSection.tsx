import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle, Phone, Mail, MapPin } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useSettings } from '@/context/SettingsProvider'
import { Reveal } from '@/components/ui/Reveal'
import { Spinner } from '@/components/ui/Spinner'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { inquiryService } from '@/services/inquiries'
import { cursorProps } from '@/lib/cursor'
import type { Property } from '@/types/property'

type State = 'idle' | 'sending' | 'sent' | 'error'

interface ContactSectionProps {
  properties: Property[]
  /** Pre-selects a listing when the form is embedded on a detail page. */
  defaultPropertyId?: number
}

export function ContactSection({ properties, defaultPropertyId }: ContactSectionProps) {
  const { t } = useLanguage()
  const { settings } = useSettings()
  const [state, setState] = useState<State>('idle')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    propertyId: defaultPropertyId ? String(defaultPropertyId) : '',
    message: '',
  })

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setState('sending')
    try {
      await inquiryService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        propertyId: form.propertyId ? Number(form.propertyId) : null,
        message: form.message.trim(),
      })
      setState('sent')
      setForm({ name: '', email: '', phone: '', propertyId: '', message: '' })
    } catch {
      setState('error')
    }
  }

  const whatsappHref = buildWhatsAppLink(
    settings.whatsapp,
    `Hello ${settings.companyName}, I'd like to discuss a property.`,
  )

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }))

  return (
    <section id="contact" data-scene="light" className="relative overflow-hidden py-24 md:py-36">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <Reveal>
            <span className="eyebrow">{t('contact.eyebrow')}</span>
            <h2 className="heading-lg mt-5">{t('contact.title')}</h2>
            <p className="body-lg mt-5 max-w-md">{t('contact.subtitle')}</p>

            <ul className="mt-12 space-y-6">
              <li className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-charcoal-900/12 text-bronze-500">
                  <Phone className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-widest2 text-charcoal-400">Phone</span>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, '')}`}
                    className="mt-1 block text-sm text-charcoal-900 transition-colors hover:text-bronze-500"
                  >
                    {settings.phone}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-charcoal-900/12 text-bronze-500">
                  <Mail className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-widest2 text-charcoal-400">Email</span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 block text-sm text-charcoal-900 transition-colors hover:text-bronze-500"
                  >
                    {settings.email}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-charcoal-900/12 text-bronze-500">
                  <MapPin className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-widest2 text-charcoal-400">Office</span>
                  <span className="mt-1 block max-w-[240px] text-sm leading-relaxed text-charcoal-900">
                    {settings.address}
                  </span>
                </span>
              </li>
            </ul>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-[#1FA855] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-all duration-500 ease-premium hover:bg-[#188F47]"
              {...cursorProps('link')}
            >
              <MessageCircle className="h-4 w-4" />
              {t('contact.form.whatsappCta')}
            </a>
          </Reveal>

          <Reveal delay={0.12} direction="left">
            <form onSubmit={onSubmit} className="rounded-2xl border border-charcoal-900/8 bg-ivory-50 p-7 shadow-[0_1px_2px_rgba(23,19,16,0.04)] md:p-10">
              <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
                <label className="block">
                  <span className="label">{t('contact.form.name')}</span>
                  <input required value={form.name} onChange={set('name')} className="field" autoComplete="name" />
                </label>
                <label className="block">
                  <span className="label">{t('contact.form.email')}</span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    className="field"
                    autoComplete="email"
                  />
                </label>
                <label className="block">
                  <span className="label">{t('contact.form.phone')}</span>
                  <input
                    required
                    value={form.phone}
                    onChange={set('phone')}
                    className="field"
                    autoComplete="tel"
                    placeholder="+62 …"
                  />
                </label>
                <label className="block">
                  <span className="label">{t('contact.form.property')}</span>
                  <select value={form.propertyId} onChange={set('propertyId')} className="field">
                    <option value="">{t('contact.form.propertyNone')}</option>
                    {properties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="label">{t('contact.form.message')}</span>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={set('message')}
                    className="field resize-none"
                  />
                </label>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <motion.button
                  type="submit"
                  disabled={state === 'sending'}
                  className="group inline-flex items-center gap-3 rounded-full bg-charcoal-900 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-100 transition-colors duration-500 ease-premium hover:bg-brown-800 disabled:opacity-60"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  {...cursorProps('link')}
                >
                  {state === 'sending' ? <Spinner /> : null}
                  {state === 'sending' ? t('contact.form.sending') : t('contact.form.submit')}
                  {state !== 'sending' ? (
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-premium group-hover:translate-x-1" />
                  ) : null}
                </motion.button>

                {state === 'sent' ? (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs leading-relaxed text-emerald-700"
                  >
                    {t('contact.form.success')}
                  </motion.p>
                ) : null}
                {state === 'error' ? (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs leading-relaxed text-rose-700"
                  >
                    {t('contact.form.error')}
                  </motion.p>
                ) : null}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
