import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Heart, Menu, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { cursorProps } from '@/lib/cursor'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useFavorites } from '@/context/FavoritesProvider'
import { lockScroll, scrollToSection } from '@/hooks/useLenis'
import { Logo } from './Logo'
import { LanguageToggle } from './LanguageToggle'

interface NavItem {
  key: string
  to: string
  hash?: string
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/' },
  { key: 'properties', to: '/properties' },
  { key: 'services', to: '/', hash: '#services' },
  { key: 'about', to: '/', hash: '#about' },
  { key: 'contact', to: '/', hash: '#contact' },
]

export function Navbar() {
  const { t } = useLanguage()
  const { count } = useFavorites()
  const location = useLocation()
  const navigate = useNavigate()
  const { scrollY } = useScroll()

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  // Only the homepage has a dark cinematic hero behind the bar.
  const overHero = location.pathname === '/' && !scrolled

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 40))

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    lockScroll(open)
    return () => lockScroll(false)
  }, [open])

  const handleNav = (item: NavItem) => {
    setOpen(false)
    if (item.hash) {
      if (location.pathname === item.to) {
        scrollToSection(item.hash)
      } else {
        navigate(item.to, { state: { scrollTo: item.hash } })
      }
      return
    }
    navigate(item.to)
  }

  const isActive = (item: NavItem) =>
    item.hash ? false : item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)

  return (
    <>
      <motion.header
        className={cn(
          'fixed inset-x-0 top-0 z-[220] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-700 ease-premium',
          overHero
            ? 'border-b border-transparent bg-transparent'
            : 'border-b border-charcoal-900/8 bg-ivory-50/80 shadow-[0_1px_20px_rgba(23,19,16,0.05)] backdrop-blur-xl',
        )}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-6 md:h-20">
          <Logo tone={overHero ? 'light' : 'dark'} />

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item)}
                className={cn(
                  'group relative text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-400',
                  overHero ? 'text-ivory-200/85 hover:text-ivory-50' : 'text-charcoal-600 hover:text-charcoal-900',
                  isActive(item) && (overHero ? 'text-ivory-50' : 'text-charcoal-900'),
                )}
                {...cursorProps('link')}
              >
                {t(`nav.${item.key}`)}
                <span
                  className={cn(
                    'absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-premium group-hover:scale-x-100',
                    overHero ? 'bg-bronze-300' : 'bg-bronze-400',
                    isActive(item) && 'scale-x-100',
                  )}
                />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4 md:gap-6">
            <LanguageToggle tone={overHero ? 'light' : 'dark'} className="hidden sm:flex" />

            <Link
              to="/favorites"
              aria-label={t('nav.favorites')}
              className={cn(
                'relative transition-colors duration-400',
                overHero ? 'text-ivory-200/85 hover:text-bronze-300' : 'text-charcoal-600 hover:text-bronze-500',
              )}
              {...cursorProps('link')}
            >
              <Heart className="h-[18px] w-[18px]" />
              <AnimatePresence>
                {count > 0 ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-bronze-400 px-1 text-[9px] font-bold text-charcoal-900"
                  >
                    {count}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </Link>

            <button
              type="button"
              onClick={() => handleNav({ key: 'contact', to: '/', hash: '#contact' })}
              className={cn(
                'hidden rounded-full border px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] transition-all duration-500 ease-premium md:inline-flex',
                overHero
                  ? 'border-white/35 text-ivory-50 hover:border-ivory-50 hover:bg-ivory-50 hover:text-charcoal-900'
                  : 'border-charcoal-900 bg-charcoal-900 text-ivory-100 hover:bg-brown-800',
              )}
              {...cursorProps('link')}
            >
              {t('nav.contactUs')}
            </button>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className={cn(
                'transition-colors duration-400 lg:hidden',
                overHero ? 'text-ivory-50' : 'text-charcoal-900',
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Full-screen animated mobile menu (§4) */}
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[240] flex flex-col bg-charcoal-950 lg:hidden"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />

            <div className="shell relative flex h-[72px] items-center justify-between">
              <Logo tone="light" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="text-ivory-50">
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="shell relative flex flex-1 flex-col justify-center gap-1" aria-label="Mobile">
              {NAV_ITEMS.map((item, index) => (
                <motion.button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item)}
                  className="border-b border-white/8 py-5 text-left font-display text-3xl font-light text-ivory-50 transition-colors duration-400 hover:text-bronze-300 sm:text-4xl"
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.18 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="mr-4 align-super text-[10px] tracking-widest2 text-bronze-400">
                    0{index + 1}
                  </span>
                  {t(`nav.${item.key}`)}
                </motion.button>
              ))}
            </nav>

            <motion.div
              className="shell relative flex items-center justify-between gap-6 pb-12 pt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <LanguageToggle tone="light" />
              <Link
                to="/favorites"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ivory-200/80"
              >
                <Heart className="h-4 w-4" />
                {t('nav.favorites')} {count > 0 ? `(${count})` : ''}
              </Link>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
