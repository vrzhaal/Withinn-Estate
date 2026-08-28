import { useMemo, useRef, useState, type FormEvent } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import {
  BedDouble,
  Bath,
  Maximize,
  LandPlot,
  Car,
  Building2,
  CalendarDays,
  FileBadge,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Check,
  ArrowLeft,
} from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useProperty, useProperties } from '@/hooks/useProperties'
import { useSeo } from '@/hooks/useSeo'
import { useSettings } from '@/context/SettingsProvider'
import { useFavorites } from '@/context/FavoritesProvider'
import { formatArea, formatPrice } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { inquiryService } from '@/services/inquiries'
import { StatusBadge } from '@/components/ui/Badge'
import { Reveal } from '@/components/ui/Reveal'
import { LoadingBlock, Spinner } from '@/components/ui/Spinner'
import { Modal } from '@/components/ui/Modal'
import { PropertyCard, coverImage } from '@/components/property/PropertyCard'
import { Lightbox } from '@/components/property/Lightbox'
import { cn } from '@/lib/cn'
import { cursorProps } from '@/lib/cursor'
import NotFound from './NotFound'

export default function PropertyDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { t, locale } = useLanguage()
  const { settings } = useSettings()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { property, loading, notFound } = useProperty(slug)
  const { properties: all } = useProperties({ publicOnly: true })

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])

  useSeo({
    title: property
      ? `${property.seoTitle || property.title} — ${settings.companyName}`
      : t('common.loading'),
    description: property?.seoDescription || property?.description?.slice(0, 155),
    image: property ? coverImage(property) : undefined,
    type: 'article',
    canonicalPath: property ? `/properties/${property.slug}` : undefined,
  })

  const similar = useMemo(
    () =>
      all
        .filter((p) => p.id !== property?.id && p.propertyType === property?.propertyType)
        .slice(0, 3),
    [all, property],
  )

  if (loading) return <div className="pt-40"><LoadingBlock /></div>
  if (notFound || !property) return <NotFound />

  const favorite = isFavorite(property.id)
  // Per-listing override wins, then the agent's number, then the company default (§12).
  const whatsappNumber = property.whatsappOverride || property.agent?.whatsapp || settings.whatsapp
  const whatsappHref = buildWhatsAppLink(
    whatsappNumber,
    `Hello, I'm interested in "${property.title}" (${formatPrice(property.price, property.currency)}). Is it still available?`,
  )

  const specs = [
    { key: 'bedrooms', Icon: BedDouble, value: String(property.bedrooms) },
    { key: 'bathrooms', Icon: Bath, value: String(property.bathrooms) },
    { key: 'landSize', Icon: LandPlot, value: formatArea(property.landSize) },
    { key: 'buildingSize', Icon: Maximize, value: formatArea(property.buildingSize) },
    { key: 'parking', Icon: Car, value: String(property.parking) },
    { key: 'propertyType', Icon: Building2, value: t(`propertyTypes.${property.propertyType}`) },
    { key: 'yearBuilt', Icon: CalendarDays, value: property.yearBuilt ? String(property.yearBuilt) : '—' },
    { key: 'certificate', Icon: FileBadge, value: property.certificate || '—' },
  ]

  return (
    <article>
      {/* Fullscreen image hero */}
      <header ref={heroRef} data-scene="dark" className="relative flex min-h-[85svh] items-end overflow-hidden bg-charcoal-950">
        <motion.div className="absolute inset-0" style={{ y: heroY, scale: heroScale }}>
          <img src={coverImage(property)} alt={property.title} className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/45 to-charcoal-950/70" aria-hidden />
        <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />

        <div className="shell relative w-full pb-16 pt-36 md:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ivory-200/60 transition-colors hover:text-bronze-300"
              {...cursorProps('link')}
            >
              <ArrowLeft className="h-3 w-3" />
              {t('nav.properties')}
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StatusBadge status={property.status} />
              <span className="text-[10px] uppercase tracking-widest2 text-bronze-300">
                {t(`propertyTypes.${property.propertyType}`)}
              </span>
            </div>

            <h1 className="heading-xl mt-5 max-w-3xl text-ivory-50">{property.title}</h1>

            <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
              <p className="flex items-center gap-2 text-sm text-ivory-200/75">
                <MapPin className="h-4 w-4 text-bronze-400" />
                {property.address || property.location}
              </p>
              <p className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-light leading-none text-bronze-300">
                {formatPrice(property.price, property.currency)}
              </p>
            </div>
          </motion.div>
        </div>
      </header>

      <div data-scene="light" className="shell grid gap-16 py-20 lg:grid-cols-[1.55fr_1fr] lg:gap-20 lg:py-28">
        <div className="min-w-0">
          {/* Overview grid */}
          <Reveal>
            <h2 className="eyebrow">{t('propertyDetail.overview')}</h2>
            <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-charcoal-900/8 sm:grid-cols-4">
              {specs.map(({ key, Icon, value }) => (
                <div key={key} className="bg-ivory-50 p-5">
                  <Icon className="h-4 w-4 text-bronze-500" strokeWidth={1.5} />
                  <dd className="mt-3 font-display text-lg font-light text-charcoal-900">{value}</dd>
                  <dt className="mt-1 text-[9px] uppercase tracking-[0.14em] text-charcoal-400">
                    {t(`propertyDetail.${key}`)}
                  </dt>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* Description */}
          <Reveal className="mt-16">
            <h2 className="eyebrow">{t('propertyDetail.description')}</h2>
            <div className="mt-6 space-y-5">
              {property.description.split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index} className="body-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          {/* Features */}
          {property.features.length > 0 ? (
            <Reveal className="mt-16">
              <h2 className="eyebrow">{t('propertyDetail.features')}</h2>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {property.features.map((feature, index) => (
                  <motion.li
                    key={feature}
                    className="flex items-center gap-3 rounded-lg border border-charcoal-900/8 bg-ivory-50 px-4 py-3 text-sm text-charcoal-600"
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.04 }}
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-bronze-500" />
                    {t(`features.${feature}`) !== `features.${feature}`
                      ? t(`features.${feature}`)
                      : feature.replace(/_/g, ' ')}
                  </motion.li>
                ))}
              </ul>
            </Reveal>
          ) : null}

          {/* Gallery */}
          {property.images.length > 1 ? (
            <Reveal className="mt-16">
              <h2 className="eyebrow">{t('propertyDetail.gallery')}</h2>
              <div className="mt-6 grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:grid-cols-3">
                {property.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className={cn(
                      'group relative overflow-hidden rounded-xl',
                      index === 0 && 'col-span-2 row-span-2',
                    )}
                    aria-label={`Open image ${index + 1}`}
                    {...cursorProps('zoom', 'Zoom')}
                  >
                    <img
                      src={image.imageUrl}
                      alt={`${property.title} — ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[900ms] ease-premium group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-charcoal-950/0 transition-colors duration-500 group-hover:bg-charcoal-950/20" />
                  </button>
                ))}
              </div>
            </Reveal>
          ) : null}

          {/* Location */}
          {property.latitude != null && property.longitude != null ? (
            <Reveal className="mt-16">
              <h2 className="eyebrow">{t('propertyDetail.location')}</h2>
              <div className="mt-6 overflow-hidden rounded-2xl border border-charcoal-900/10">
                <iframe
                  title={`${property.title} map`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[320px] w-full border-0 grayscale-[0.35]"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${property.longitude - 0.02}%2C${property.latitude - 0.012}%2C${property.longitude + 0.02}%2C${property.latitude + 0.012}&layer=mapnik&marker=${property.latitude}%2C${property.longitude}`}
                />
              </div>
              <p className="mt-3 text-[11px] text-charcoal-400">{property.address || property.location}</p>
            </Reveal>
          ) : null}
        </div>

        {/* Sticky action rail */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal direction="left">
            <div className="rounded-2xl border border-charcoal-900/8 bg-ivory-50 p-7 shadow-[0_1px_2px_rgba(23,19,16,0.04)]">
              <span className="text-[10px] uppercase tracking-widest2 text-charcoal-400">
                {t('propertyDetail.overview')}
              </span>
              <p className="mt-3 font-display text-3xl font-light text-charcoal-900">
                {formatPrice(property.price, property.currency)}
              </p>

              {property.agent ? (
                <div className="mt-7 flex items-center gap-4 border-t border-charcoal-900/8 pt-7">
                  {property.agent.photoUrl ? (
                    <img
                      src={property.agent.photoUrl}
                      alt={property.agent.name}
                      loading="lazy"
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-[0.14em] text-charcoal-400">
                      {t('propertyDetail.listedBy')}
                    </span>
                    <p className="mt-1 truncate text-sm font-medium text-charcoal-900">{property.agent.name}</p>
                    <p className="truncate text-xs text-charcoal-400">{property.agent.phone}</p>
                  </div>
                </div>
              ) : null}

              <div className="mt-7 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setScheduleOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-charcoal-900 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-100 transition-colors duration-500 hover:bg-brown-800"
                  {...cursorProps('link')}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  {t('propertyDetail.schedule')}
                </button>

                <a
                  href={`tel:${(property.agent?.phone ?? settings.phone).replace(/\s/g, '')}`}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-charcoal-900/20 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal-900 transition-all duration-500 hover:border-charcoal-900 hover:bg-charcoal-900 hover:text-ivory-100"
                  {...cursorProps('link')}
                >
                  <Phone className="h-3.5 w-3.5" />
                  {t('propertyDetail.contactAgent')}
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1FA855] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors duration-500 hover:bg-[#188F47]"
                  {...cursorProps('link')}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {t('propertyDetail.whatsappAgent')}
                </a>

                <button
                  type="button"
                  onClick={() => toggleFavorite(property.id)}
                  className={cn(
                    'inline-flex items-center justify-center gap-2.5 rounded-full border px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-all duration-500',
                    favorite
                      ? 'border-bronze-400 bg-bronze-400/15 text-bronze-600'
                      : 'border-charcoal-900/15 text-charcoal-400 hover:border-charcoal-900/40 hover:text-charcoal-900',
                  )}
                  {...cursorProps('link')}
                >
                  <Heart className={cn('h-3.5 w-3.5', favorite && 'fill-current')} />
                  {t('nav.favorites')}
                </button>
              </div>
            </div>
          </Reveal>
        </aside>
      </div>

      {/* Similar listings */}
      {similar.length > 0 ? (
        <section data-scene="shade" className="border-t border-charcoal-900/8 py-20 md:py-28">
          <div className="shell">
            <Reveal>
              <h2 className="heading-md">{t('propertyDetail.similar')}</h2>
            </Reveal>
            <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.08}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Lightbox
        images={property.images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
        title={property.title}
      />

      <ScheduleViewingModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        propertyId={property.id}
        propertyTitle={property.title}
        locale={locale}
      />
    </article>
  )
}

function ScheduleViewingModal({
  open,
  onClose,
  propertyId,
  propertyTitle,
}: {
  open: boolean
  onClose: () => void
  propertyId: number
  propertyTitle: string
  locale: string
}) {
  const { t } = useLanguage()
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', message: '' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setState('sending')
    try {
      await inquiryService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        propertyId,
        message: `[Viewing request${form.date ? ` — ${form.date}` : ''}] ${propertyTitle}. ${form.message}`.trim(),
      })
      setState('sent')
    } catch {
      setState('error')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t('propertyDetail.scheduleModal.title')}>
      {state === 'sent' ? (
        <p className="text-sm leading-relaxed text-emerald-700">{t('propertyDetail.scheduleModal.success')}</p>
      ) : (
        <form onSubmit={submit} className="grid gap-6">
          <label className="block">
            <span className="label">{t('contact.form.name')}</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field"
            />
          </label>
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="label">{t('contact.form.email')}</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field"
              />
            </label>
            <label className="block">
              <span className="label">{t('contact.form.phone')}</span>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field"
              />
            </label>
          </div>
          <label className="block">
            <span className="label">{t('propertyDetail.scheduleModal.date')}</span>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="field"
            />
          </label>
          <label className="block">
            <span className="label">{t('contact.form.message')}</span>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="field resize-none"
            />
          </label>

          {state === 'error' ? (
            <p className="text-xs text-rose-700">{t('contact.form.error')}</p>
          ) : null}

          <button
            type="submit"
            disabled={state === 'sending'}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-charcoal-900 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-100 transition-colors hover:bg-brown-800 disabled:opacity-60"
          >
            {state === 'sending' ? <Spinner /> : null}
            {t('propertyDetail.scheduleModal.submit')}
          </button>
        </form>
      )}
    </Modal>
  )
}
