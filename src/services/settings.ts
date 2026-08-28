import { api } from './api'
import type { Settings } from '@/types/property'

/**
 * Mirrors the defaults the settings function returns for an empty table, so the
 * public site (and the WhatsApp button in particular) always has a number.
 */
export const FALLBACK_SETTINGS: Settings = {
  id: 0,
  companyName: 'Property Agency & Management',
  logoUrl: '',
  phone: '+62 811 1112 2200',
  whatsapp: '+62 811 1112 2200',
  email: 'hello@propertyagency.example',
  address: 'Jl. Petitenget No. 21, Seminyak, Bali, Indonesia',
  instagram: 'https://instagram.com/propertyagency',
  facebook: 'https://facebook.com/propertyagency',
  youtube: 'https://youtube.com/@propertyagency',
  defaultCurrency: 'IDR',
  seoTitle: 'Property Agency & Management',
  seoDescription:
    'Exceptional properties, thoughtfully managed. Villas, residences and estates across Indonesia.',
}

export const settingsService = {
  async get(): Promise<Settings> {
    try {
      return await api.get<Settings>('/api/settings')
    } catch {
      return FALLBACK_SETTINGS
    }
  },
  update(input: Omit<Settings, 'id'>): Promise<Settings> {
    return api.put<Settings>('/api/settings', input)
  },
}
