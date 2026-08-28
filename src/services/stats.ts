import { api } from './api'
import type { PropertyStatus } from '@/types/property'

export interface DashboardStats {
  totalProperties: number
  publishedProperties: number
  draftProperties: number
  soldProperties: number
  totalInquiries: number
  listingsOverTime: { month: string; count: number }[]
  inquiriesOverTime: { month: string; count: number }[]
  statusBreakdown: { status: PropertyStatus; count: number }[]
  recentProperties: {
    id: number
    title: string
    slug: string
    status: PropertyStatus
    price: number
    currency: string
    createdAt: string
  }[]
  recentInquiries: {
    id: number
    name: string
    status: string
    propertyTitle: string | null
    createdAt: string
  }[]
}

export const statsService = {
  get(): Promise<DashboardStats> {
    return api.get<DashboardStats>('/api/stats')
  },
}
