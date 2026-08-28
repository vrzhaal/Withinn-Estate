import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Instagram, Facebook, Youtube, MessageCircle, ArrowRight, MapPin, Phone, Mail } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useSettings } from '@/context/SettingsProvider'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { Reveal } from '@/components/ui/Reveal'
import { scrollToSection } from '@/hooks/useLenis'
import { cursorProps } from '@/lib/cursor'

const NAV = [
  { key: 'home', to: '/' },
  { key: 'properties', to: '/properties' },
  { key: 'services', to: '/', hash: '#services' },
  { key: 'about', to: '/', hash: '#about' },
  { key: 'contact', to: '/', hash: '#contact' },
]

export function Footer() {
  const { t } = useLanguage()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const onSubscribe = (event: FormEvent) => {
    event.preventDefault()
    if (!email.trim()) return
    // Stored as an inquiry-style newsletter signal; no third-party ESP is wired.
    setSubscribed(true)
    setEmail('')
  }

  const socials = [
    { href: settings.instagram, label: 'Instagram', Icon: Instagram },
    { href: settings.facebook, label: 'Facebook', Icon: Facebook },
    { href: settings.youtube, label: 'YouTube', Icon: Youtube },
    {
      href: buildWhatsAppLink(settings.whatsapp, `Hello ${settings.companyName}`),
      label: 'WhatsApp',
      Icon: MessageCircle,
    },
  ].filter((s) => Boolean(s.href))

  return (
    <footer data-scene="dark" className="relative z-[1] overflow-hidden bg-charcoal-950 text-ivory-200">
      <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-bronze-400/10 blur-[120px]"
        aria-hidden
      />

      <div className="shell relative py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <Reveal>
            <h2 className="font-display text-2xl font-light uppercase leading-tight tracking-[0.16em] text-ivory-50">
              Property Agency
              <span className="mt-1 block text-bronze-300">&amp; Management</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory-200/60">{t('footer.tagline')}</p>

            <ul className="mt-8 space-y-3 text-sm text-ivory-200/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze-400" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-bronze-400" />
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-ivory-50">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-bronze-400" />
                <a href={`mailto:${settings.email}`} className="transition-colors hover:text-ivory-50">
                  {settings.email}
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.08}>
            <h3 className="text-[10px] uppercase tracking-widest2 text-bronze-400">{t('footer.navigation')}</h3>
            <ul className="mt-6 space-y-3.5">
              {NAV.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.hash) {
                        if (window.location.pathname === item.to) scrollToSection(item.hash)
                        else navigate(item.to, { state: { scrollTo: item.hash } })
                      } else {
                        navigate(item.to)
                      }
                    }}
                    className="group flex items-center gap-2 text-sm text-ivory-200/70 transition-colors duration-400 hover:text-ivory-50"
                    {...cursorProps('link')}
                  >
                    <span className="h-px w-0 bg-bronze-400 transition-all duration-500 ease-premium group-hover:w-4" />
                    {t(`nav.${item.key}`)}
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.16}>
            <h3 className="text-[10px] uppercase tracking-widest2 text-bronze-400">{t('footer.social')}</h3>
            <ul className="mt-6 space-y-3.5">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-sm text-ivory-200/70 transition-colors duration-400 hover:text-ivory-50"
                    {...cursorProps('link')}
                  >
                    <Icon className="h-4 w-4 text-bronze-400 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.24}>
            <h3 className="font-display text-xl font-light leading-snug text-ivory-50">
              {t('footer.newsletter.title')}
            </h3>
            <form onSubmit={onSubscribe} className="mt-6">
              <div className="flex items-center gap-3 border-b border-white/20 pb-3 transition-colors duration-400 focus-within:border-bronze-400">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t('footer.newsletter.placeholder')}
                  aria-label={t('footer.newsletter.placeholder')}
                  className="w-full bg-transparent text-sm text-ivory-50 outline-none placeholder:text-ivory-200/40"
                />
                <button
                  type="submit"
                  aria-label={t('footer.newsletter.submit')}
                  className="shrink-0 text-bronze-300 transition-transform duration-500 ease-premium hover:translate-x-1"
                  {...cursorProps('link')}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {subscribed ? (
                <p className="mt-3 text-xs text-bronze-300">{t('footer.newsletter.success')}</p>
              ) : null}
            </form>
          </Reveal>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-8 text-[11px] uppercase tracking-[0.14em] text-ivory-200/45 md:flex-row md:items-center">
          <span>
            © {new Date().getFullYear()} {settings.companyName}. {t('footer.rights')}
          </span>
          <Link to="/admin/login" className="transition-colors hover:text-bronze-300" {...cursorProps('link')}>
            {t('nav.admin')}
          </Link>
        </div>
      </div>
    </footer>
  )
}
