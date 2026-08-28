import { api, ApiError } from './api'
import { MOCK_PROPERTIES, attachAgents } from '@/data/mockProperties'
import type { Property, PropertyFilters, PropertyImage, PropertyInput } from '@/types/property'

const PUBLIC_STATUSES = new Set(['published', 'featured', 'sold', 'rented'])

/** Mirrors the server-side upload guard so bad files are rejected before the round trip (§31). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
export const ALLOWED_UPLOAD_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

/**
 * The API is the source of truth. When it is unreachable (no database
 * provisioned yet, offline preview, first-run before seeding) we transparently
 * fall back to the bundled sample portfolio so the UI is never empty (§37).
 */
let apiHealthy = true

export function isApiHealthy(): boolean {
  return apiHealthy
}

function buildQuery(filters: PropertyFilters): string {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.location) params.set('location', filters.location)
  if (filters.propertyType) params.set('propertyType', filters.propertyType)
  if (filters.status) params.set('status', filters.status)
  if (filters.minPrice != null) params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice != null) params.set('maxPrice', String(filters.maxPrice))
  if (filters.bedrooms) params.set('bedrooms', String(filters.bedrooms))
  if (filters.bathrooms) params.set('bathrooms', String(filters.bathrooms))
  if (filters.sort) params.set('sort', filters.sort)
  if (!filters.publicOnly) params.set('includeAll', 'true')
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** Client-side equivalent of the SQL filtering, used only by the mock fallback. */
export function filterMock(list: Property[], filters: PropertyFilters): Property[] {
  let out = [...list]

  if (filters.publicOnly) out = out.filter((p) => PUBLIC_STATUSES.has(p.status))
  if (filters.status) out = out.filter((p) => p.status === filters.status)
  if (filters.propertyType) out = out.filter((p) => p.propertyType === filters.propertyType)
  if (filters.location) {
    const needle = filters.location.toLowerCase()
    out = out.filter((p) => p.location.toLowerCase().includes(needle))
  }
  if (filters.q) {
    const needle = filters.q.toLowerCase()
    out = out.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.location.toLowerCase().includes(needle) ||
        p.address.toLowerCase().includes(needle),
    )
  }
  if (filters.minPrice != null) out = out.filter((p) => p.price >= filters.minPrice!)
  if (filters.maxPrice != null) out = out.filter((p) => p.price <= filters.maxPrice!)
  if (filters.bedrooms) out = out.filter((p) => p.bedrooms >= filters.bedrooms!)
  if (filters.bathrooms) out = out.filter((p) => p.bathrooms >= filters.bathrooms!)

  switch (filters.sort) {
    case 'price-asc':
      out.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      out.sort((a, b) => b.price - a.price)
      break
    case 'featured':
      out.sort((a, b) => Number(b.featured) - Number(a.featured) || b.price - a.price)
      break
    default:
      out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }

  return attachAgents(out)
}

export const propertyService = {
  async list(filters: PropertyFilters = { publicOnly: true }): Promise<Property[]> {
    try {
      const data = await api.get<Property[]>(`/api/properties${buildQuery(filters)}`)
      apiHealthy = true
      return data
    } catch (error) {
      // A 401 is a real authorisation answer, not an outage — surface it.
      if (error instanceof ApiError && error.status === 401) throw error
      apiHealthy = false
      return filterMock(MOCK_PROPERTIES, filters)
    }
  },

  async get(idOrSlug: string | number): Promise<Property | null> {
    try {
      const data = await api.get<Property>(`/api/properties/${idOrSlug}`)
      apiHealthy = true
      return data
    } catch (error) {
      if (error instanceof ApiError && error.status === 404 && apiHealthy) return null
      if (error instanceof ApiError && error.status === 401) throw error
      apiHealthy = false
      const found = MOCK_PROPERTIES.find(
        (p) => p.slug === String(idOrSlug) || p.id === Number(idOrSlug),
      )
      return found ? attachAgents([found])[0] : null
    }
  },

  create(input: PropertyInput): Promise<Property> {
    return api.post<Property>('/api/properties', input)
  },

  update(id: number, input: Partial<PropertyInput>): Promise<Property> {
    return api.put<Property>(`/api/properties/${id}`, input)
  },

  patch(id: number, input: Partial<PropertyInput>): Promise<Property> {
    return api.patch<Property>(`/api/properties/${id}`, input)
  },

  remove(id: number): Promise<void> {
    return api.delete<void>(`/api/properties/${id}`)
  },

  /** Multipart-free upload: the function accepts base64 so we stay on one JSON contract. */
  async uploadImage(propertyId: number, file: File): Promise<PropertyImage> {
    if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
      throw new Error('Unsupported image type. Use JPEG, PNG, WEBP or AVIF.')
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error('Image exceeds the 4MB upload limit.')
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Could not read file'))
      reader.readAsDataURL(file)
    })
    const dataBase64 = dataUrl.split(',')[1] ?? ''
    return api.post<PropertyImage>(`/api/properties/${propertyId}/images`, {
      filename: file.name,
      contentType: file.type,
      dataBase64,
    })
  },

  reorderImages(propertyId: number, order: number[]): Promise<PropertyImage[]> {
    return api.patch<PropertyImage[]>(`/api/properties/${propertyId}/images`, { order })
  },

  setFeaturedImage(propertyId: number, featuredImageId: number): Promise<PropertyImage[]> {
    return api.patch<PropertyImage[]>(`/api/properties/${propertyId}/images`, { featuredImageId })
  },

  deleteImage(propertyId: number, imageId: number): Promise<void> {
    return api.delete<void>(`/api/properties/${propertyId}/images/${imageId}`)
  },

  seed(): Promise<{ seeded: boolean; properties: number; agents: number }> {
    return api.post('/api/seed')
  },
}
