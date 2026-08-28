import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import en from './en.json'
import id from './id.json'

export type Locale = 'en' | 'id'

/** Values may be nested objects, so lookups walk a dot path (§23). */
type Dictionary = Record<string, unknown>

const DICTIONARIES: Record<Locale, Dictionary> = { en, id }

const STORAGE_KEY = 'pam.locale'

function resolve(dictionary: Dictionary, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Dictionary)) {
      return (acc as Dictionary)[key]
    }
    return undefined
  }, dictionary)
}

export type Translate = (key: string, vars?: Record<string, string | number>) => string

interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Translate
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'en'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'id') return stored
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale)
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = (next: Locale) => setLocaleState(next)

  const t = useMemo<Translate>(
    () => (key, vars) => {
      const value = resolve(DICTIONARIES[locale], key)
      const fallback = resolve(DICTIONARIES.en, key)
      let out = typeof value === 'string' ? value : typeof fallback === 'string' ? fallback : key
      if (vars) {
        for (const [name, replacement] of Object.entries(vars)) {
          out = out.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement))
        }
      }
      return out
    },
    [locale],
  )

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
