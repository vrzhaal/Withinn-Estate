/**
 * Shared domain types. These mirror the Postgres tables in `db/schema.ts` one
 * for one, but with the API's JSON shape (numeric prices as `number`,
 * timestamps as ISO strings) rather than the driver's row shape.
 */

export type PropertyStatus = 'draft' | 'published' | 'featured' | 'sold' | 'rented' | 'archived'

export type PropertyType = 'villa' | 'house' | 'apartment' | 'estate' | 'land' | 'commercial'

export type InquiryStatus = 'new' | 'contacted' | 'follow-up' | 'closed'

export interface PropertyImage {
  id: number
  propertyId?: number
  imageUrl: string
  sortOrder: number
  isFeatured: boolean
}

export interface Agent {
  id: number
  name: string
  email: string
  phone: string
  whatsapp: string
  photoUrl: string
  bio: string
}

export interface Property {
  id: number
  title: string
  slug: string
  description: string
  price: number
  currency: string
  location: string
  address: string
  propertyType: PropertyType
  status: PropertyStatus
  bedrooms: number
  bathrooms: number
  landSize: number
  buildingSize: number
  parking: number
  yearBuilt: number | null
  certificate: string
  featured: boolean
  latitude: number | null
  longitude: number | null
  /** Optional per-listing WhatsApp number; falls back to the global setting (§12). */
  whatsappOverride: string
  seoTitle: string
  seoDescription: string
  agentId: number | null
  images: PropertyImage[]
  features: string[]
  agent?: Agent | null
  createdAt: string
  updatedAt: string
}

/** Payload accepted by the create/update endpoints. */
export interface PropertyInput {
  title: string
  slug: string
  description: string
  price: number
  currency: string
  location: string
  address: string
  propertyType: PropertyType
  status: PropertyStatus
  bedrooms: number
  bathrooms: number
  landSize: number
  buildingSize: number
  parking: number
  yearBuilt: number | null
  certificate: string
  featured: boolean
  latitude: number | null
  longitude: number | null
  whatsappOverride: string
  seoTitle: string
  seoDescription: string
  agentId: number | null
  features: string[]
  images: { imageUrl: string; sortOrder: number; isFeatured: boolean }[]
}

export interface Inquiry {
  id: number
  name: string
  email: string
  phone: string
  propertyId: number | null
  propertyTitle: string | null
  message: string
  status: InquiryStatus
  createdAt: string
}

export interface Settings {
  id: number
  companyName: string
  logoUrl: string
  phone: string
  whatsapp: string
  email: string
  address: string
  instagram: string
  facebook: string
  youtube: string
  defaultCurrency: string
  seoTitle: string
  seoDescription: string
}

export type PropertySort = 'newest' | 'price-asc' | 'price-desc' | 'featured'

export interface PropertyFilters {
  q?: string
  location?: string
  propertyType?: PropertyType | ''
  status?: PropertyStatus | ''
  minPrice?: number
  maxPrice?: number
  bedrooms?: number
  bathrooms?: number
  sort?: PropertySort
  /** When true only publicly visible statuses are returned. */
  publicOnly?: boolean
}
