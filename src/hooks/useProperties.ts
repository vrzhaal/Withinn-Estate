import { useCallback, useEffect, useMemo, useState } from 'react'
import { propertyService } from '@/services/properties'
import type { Property, PropertyFilters } from '@/types/property'

interface UsePropertiesResult {
  properties: Property[]
  loading: boolean
  error: string | null
  reload: () => void
}

/** Fetches a property collection through the service layer (API → mock fallback). */
export function useProperties(filters: PropertyFilters): UsePropertiesResult {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  // Stringify so callers can pass a fresh object literal each render.
  const key = JSON.stringify(filters)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    propertyService
      .list(JSON.parse(key) as PropertyFilters)
      .then((data) => {
        if (!cancelled) setProperties(data)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unknown error')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [key, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])

  return useMemo(() => ({ properties, loading, error, reload }), [properties, loading, error, reload])
}

export function useProperty(idOrSlug: string | undefined) {
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!idOrSlug) return
    let cancelled = false
    setLoading(true)
    setNotFound(false)

    propertyService
      .get(idOrSlug)
      .then((data) => {
        if (cancelled) return
        if (!data) setNotFound(true)
        setProperty(data)
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [idOrSlug])

  return { property, loading, notFound }
}
