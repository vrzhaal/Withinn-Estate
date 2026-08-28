import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FALLBACK_SETTINGS, settingsService } from '@/services/settings'
import type { Settings } from '@/types/property'

interface SettingsContextValue {
  settings: Settings
  loading: boolean
  refresh: () => Promise<void>
  applyLocal: (next: Settings) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(FALLBACK_SETTINGS)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const next = await settingsService.get()
    setSettings(next)
  }, [])

  useEffect(() => {
    let cancelled = false
    settingsService
      .get()
      .then((next) => {
        if (!cancelled) setSettings(next)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({ settings, loading, refresh, applyLocal: setSettings }),
    [settings, loading, refresh],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

/** Single source for company details — including the WhatsApp number (§12). */
export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
