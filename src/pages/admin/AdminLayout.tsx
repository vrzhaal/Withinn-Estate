import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  Inbox,
  Users,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '@/context/AuthProvider'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { LoadingBlock } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

const NAV = [
  { key: 'dashboard', to: '/admin', Icon: LayoutDashboard, end: true },
  { key: 'properties', to: '/admin/properties', Icon: Building2, end: false },
  { key: 'addProperty', to: '/admin/properties/new', Icon: PlusCircle, end: true },
  { key: 'inquiries', to: '/admin/inquiries', Icon: Inbox, end: true },
  { key: 'agents', to: '/admin/agents', Icon: Users, end: true },
  { key: 'settings', to: '/admin/settings', Icon: SettingsIcon, end: true },
]

/**
 * Admin shell + client-side guard. The CDN already blocks `/admin/*` for anyone
 * without the `admin` role (see netlify.toml) and every privileged function
 * re-checks the role server-side — this layer is UX, not the security boundary.
 */
export default function AdminLayout() {
  const { t } = useLanguage()
  const { user, isAdmin, loading, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal-50">
        <LoadingBlock />
      </div>
    )
  }

  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal-50 p-6">
        <div className="w-full max-w-md">
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title={t('errorStates.unauthorizedTitle')}
            body={t('errorStates.unauthorizedBody')}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <ButtonLink to="/" variant="outline" size="sm">
                  {t('common.backHome')}
                </ButtonLink>
                <button
                  type="button"
                  onClick={() => signOut().then(() => navigate('/admin/login'))}
                  className="rounded-full bg-charcoal-900 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-100"
                >
                  {t('admin.sidebar.logout')}
                </button>
              </div>
            }
          />
        </div>
      </div>
    )
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-7">
        <span className="block font-display text-[13px] uppercase tracking-[0.2em] text-ivory-50">
          Property Agency
        </span>
        <span className="mt-1 block text-[9px] uppercase tracking-widest2 text-bronze-400">
          &amp; Management
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map(({ key, to, Icon, end }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[12px] font-medium transition-all duration-400',
                isActive
                  ? 'bg-bronze-400/15 text-bronze-200'
                  : 'text-ivory-200/60 hover:bg-white/5 hover:text-ivory-50',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-bronze-300' : '')} strokeWidth={1.6} />
                {t(`admin.sidebar.${key}`)}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/8 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[12px] font-medium text-ivory-200/60 transition-colors hover:bg-white/5 hover:text-ivory-50"
        >
          <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
          {t('admin.sidebar.viewSite')}
        </a>
        <button
          type="button"
          onClick={() => signOut().then(() => navigate('/admin/login', { replace: true }))}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[12px] font-medium text-ivory-200/60 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.6} />
          {t('admin.sidebar.logout')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-charcoal-50 lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 bg-charcoal-950 lg:block">{sidebar}</aside>

      {/* Mobile drawer (§28) */}
      <AnimatePresence>
        {drawerOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              className="fixed inset-0 z-[230] bg-charcoal-950/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-[235] w-[268px] bg-charcoal-950 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="absolute right-4 top-6 text-ivory-200/60"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebar}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-charcoal-900/8 bg-white/85 px-4 backdrop-blur-xl md:px-7">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="text-charcoal-600 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <label className="relative hidden max-w-sm flex-1 items-center sm:flex">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-charcoal-400" />
            <input
              type="search"
              placeholder={t('admin.topbar.search')}
              aria-label={t('admin.topbar.search')}
              className="field-boxed pl-9"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  const value = (event.target as HTMLInputElement).value.trim()
                  navigate(value ? `/admin/properties?q=${encodeURIComponent(value)}` : '/admin/properties')
                }
              }}
            />
          </label>

          <div className="ml-auto flex items-center gap-4">
            <LanguageToggle />
            <button
              type="button"
              aria-label={t('admin.topbar.notifications')}
              onClick={() => navigate('/admin/inquiries')}
              className="relative text-charcoal-400 transition-colors hover:text-charcoal-900"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-bronze-400" />
            </button>
            <div className="flex items-center gap-3 border-l border-charcoal-900/10 pl-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal-900 text-[11px] font-semibold text-ivory-100">
                {(user.email ?? 'A').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden max-w-[160px] truncate text-xs text-charcoal-600 md:block">{user.email}</span>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
