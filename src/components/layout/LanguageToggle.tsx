import { cn } from '@/lib/cn'
import { useLanguage, type Locale } from '@/lib/i18n/LanguageProvider'

const LOCALES: Locale[] = ['en', 'id']

/** EN | ID switch — flips the whole interface immediately (§23). */
export function LanguageToggle({ tone = 'dark', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const { locale, setLocale, t } = useLanguage()
  const light = tone === 'light'

  return (
    <div
      className={cn('flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em]', className)}
      role="group"
      aria-label={t('common.language')}
    >
      {LOCALES.map((code, index) => (
        <span key={code} className="flex items-center">
          {index > 0 ? <span className={cn('mx-1', light ? 'text-white/30' : 'text-charcoal-900/25')}>|</span> : null}
          <button
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={locale === code}
            className={cn(
              'transition-colors duration-300',
              locale === code
                ? light
                  ? 'text-bronze-300'
                  : 'text-bronze-500'
                : light
                  ? 'text-ivory-200/60 hover:text-ivory-50'
                  : 'text-charcoal-400 hover:text-charcoal-900',
            )}
          >
            {code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  )
}
