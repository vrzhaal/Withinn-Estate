import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Lock, Mail } from 'lucide-react'
import { useAuth } from '@/context/AuthProvider'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Spinner } from '@/components/ui/Spinner'
import { useSeo } from '@/hooks/useSeo'

export default function AdminLogin() {
  const { t } = useLanguage()
  const { signIn, user, isAdmin, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useSeo({ title: `${t('admin.login.title')} — Property Agency & Management` })

  const from = (location.state as { from?: string } | null)?.from ?? '/admin'

  // Already signed in with the right role — skip the form (§14 role-based redirect).
  useEffect(() => {
    if (!loading && user && isAdmin) navigate(from, { replace: true })
  }, [loading, user, isAdmin, from, navigate])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-charcoal-950 px-6 py-16">
      <div className="absolute inset-0 bg-grain opacity-[0.05]" aria-hidden />
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full bg-bronze-400/10 blur-[130px]"
        aria-hidden
      />
      <img
        src="https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1600&q=80"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover opacity-[0.14]"
      />

      <motion.div
        className="relative w-full max-w-[430px]"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          to="/"
          className="mb-9 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ivory-200/55 transition-colors hover:text-bronze-300"
        >
          <ArrowLeft className="h-3 w-3" />
          {t('admin.login.back')}
        </Link>

        <div className="rounded-2xl border border-white/10 bg-charcoal-900/70 p-8 backdrop-blur-2xl md:p-10">
          <span className="block font-display text-[13px] uppercase tracking-[0.2em] text-ivory-50">
            Property Agency
          </span>
          <span className="mt-1 block text-[9px] uppercase tracking-widest2 text-bronze-400">
            &amp; Management
          </span>

          <h1 className="mt-9 font-display text-3xl font-light text-ivory-50">{t('admin.login.title')}</h1>
          <p className="mt-2 text-xs text-ivory-200/50">{t('admin.login.subtitle')}</p>

          <form onSubmit={onSubmit} className="mt-9 space-y-7">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-200/50">
                {t('admin.login.email')}
              </span>
              <span className="flex items-center gap-3 border-b border-white/20 pb-2.5 transition-colors focus-within:border-bronze-400">
                <Mail className="h-4 w-4 shrink-0 text-bronze-400" />
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-transparent text-sm text-ivory-50 outline-none placeholder:text-ivory-200/30"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory-200/50">
                {t('admin.login.password')}
              </span>
              <span className="flex items-center gap-3 border-b border-white/20 pb-2.5 transition-colors focus-within:border-bronze-400">
                <Lock className="h-4 w-4 shrink-0 text-bronze-400" />
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-transparent text-sm text-ivory-50 outline-none placeholder:text-ivory-200/30"
                />
              </span>
            </label>

            {error ? (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
              >
                {error}
              </motion.p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-bronze-400 px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal-900 transition-colors duration-500 hover:bg-bronze-300 disabled:opacity-60"
            >
              {submitting ? <Spinner /> : null}
              {submitting ? t('admin.login.signingIn') : t('admin.login.submit')}
            </button>
          </form>

          <p className="mt-7 border-t border-white/8 pt-6 text-[11px] leading-relaxed text-ivory-200/40">
            {t('admin.login.demoNote')}
          </p>
        </div>
      </motion.div>
    </div>
  )
}
