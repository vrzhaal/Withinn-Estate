import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Save } from 'lucide-react'
import { settingsService } from '@/services/settings'
import { useSettings } from '@/context/SettingsProvider'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { useToast } from '@/components/ui/Toast'
import { Spinner, LoadingBlock } from '@/components/ui/Spinner'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import type { Settings } from '@/types/property'
import { cn } from '@/lib/cn'

type SettingsForm = Omit<Settings, 'id'>

const CURRENCIES = ['IDR', 'USD', 'EUR', 'SGD', 'AUD']

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-charcoal-900/8 bg-white p-5 md:p-6">
      <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-600">{title}</h2>
      {children}
    </section>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  hint,
  placeholder,
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  hint?: string
  placeholder?: string
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="label">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="field-boxed"
      />
      {hint ? <span className="mt-1 block text-[11px] leading-relaxed text-charcoal-400">{hint}</span> : null}
    </label>
  )
}

export default function AdminSettings() {
  const { t } = useLanguage()
  const toast = useToast()
  const { settings, loading, applyLocal, refresh } = useSettings()
  const [form, setForm] = useState<SettingsForm | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (settings) {
      const { id: _id, ...rest } = settings
      setForm(rest)
    }
  }, [settings])

  const set = (key: keyof SettingsForm, value: string) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!form) return
    setSaving(true)
    try {
      const updated = await settingsService.update(form)
      applyLocal(updated)
      toast.push(t('admin.settings.saved'))
      await refresh()
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) return <LoadingBlock className="py-32" label={t('common.loading')} />

  return (
    <form onSubmit={submit} className="space-y-5 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light text-charcoal-900">{t('admin.settings.title')}</h1>
          <p className="mt-1 text-sm text-charcoal-400">
            These values drive the public site header, footer, contact section and every WhatsApp link.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-charcoal-900 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-100 transition-colors hover:bg-brown-600 disabled:opacity-60"
        >
          {saving ? <Spinner /> : <Save className="h-3.5 w-3.5" />}
          {saving ? t('admin.propertyForm.saving') : t('admin.settings.save')}
        </button>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        <Section title={t('admin.settings.company')}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label={t('admin.settings.companyName')}
              value={form.companyName}
              onChange={(value) => set('companyName', value)}
              className="sm:col-span-2"
            />
            <Field
              label={t('admin.settings.logo')}
              value={form.logoUrl}
              onChange={(value) => set('logoUrl', value)}
              type="url"
              placeholder="https://…"
              hint="Leave empty to use the built-in monogram wordmark."
              className="sm:col-span-2"
            />
            <Field label={t('admin.settings.phone')} value={form.phone} onChange={(value) => set('phone', value)} />
            <Field
              label={t('admin.settings.email')}
              value={form.email}
              onChange={(value) => set('email', value)}
              type="email"
            />
            <Field
              label={t('admin.settings.address')}
              value={form.address}
              onChange={(value) => set('address', value)}
              className="sm:col-span-2"
            />
          </div>
        </Section>

        <div className="space-y-5">
          {/* The single source of truth for every WhatsApp CTA (§12). */}
          <Section title={t('admin.settings.whatsapp')}>
            <Field
              label={t('admin.settings.whatsapp')}
              value={form.whatsapp}
              onChange={(value) => set('whatsapp', value)}
              placeholder="+62XXXXXXXXXX"
              hint="Used by the floating button, contact section and every property without its own override."
            />
            <a
              href={buildWhatsAppLink(form.whatsapp, 'Test message from the admin console.')}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors',
                form.whatsapp
                  ? 'border-emerald-600/30 text-emerald-700 hover:bg-emerald-50'
                  : 'pointer-events-none border-charcoal-900/10 text-charcoal-400',
              )}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Test link
            </a>
          </Section>

          <Section title={t('admin.settings.social')}>
            <div className="grid gap-5">
              <Field
                label="Instagram"
                value={form.instagram}
                onChange={(value) => set('instagram', value)}
                type="url"
              />
              <Field label="Facebook" value={form.facebook} onChange={(value) => set('facebook', value)} type="url" />
              <Field label="YouTube" value={form.youtube} onChange={(value) => set('youtube', value)} type="url" />
            </div>
          </Section>
        </div>

        <Section title={t('admin.settings.seo')}>
          <div className="grid gap-5">
            <Field label={t('admin.settings.seo')} value={form.seoTitle} onChange={(value) => set('seoTitle', value)} />
            <label className="block">
              <span className="label">{t('admin.propertyForm.seoDescription')}</span>
              <textarea
                rows={4}
                value={form.seoDescription}
                onChange={(event) => set('seoDescription', event.target.value)}
                className="field-boxed resize-y"
              />
            </label>
          </div>
        </Section>

        <Section title={`${t('admin.settings.currency')} · ${t('common.language')}`}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="label">{t('admin.settings.currency')}</span>
              <select
                value={form.defaultCurrency}
                onChange={(event) => set('defaultCurrency', event.target.value)}
                className="field-boxed"
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <span className="label">{t('common.language')}</span>
              <div className="rounded-lg border border-charcoal-900/12 px-3 py-2.5">
                <LanguageToggle />
              </div>
              <span className="mt-1 block text-[11px] leading-relaxed text-charcoal-400">
                Interface language is per visitor and stored locally — switching here changes the console immediately.
              </span>
            </div>
          </div>
        </Section>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-xl border border-bronze-400/25 bg-bronze-100/40 px-5 py-4 text-xs leading-relaxed text-charcoal-600"
      >
        Settings are stored in the <code className="font-mono">settings</code> table — a single row that the public site
        reads on load. Nothing here is baked into the bundle, so the WhatsApp number and company details can be changed
        without a redeploy.
      </motion.p>
    </form>
  )
}
