import { api } from './api'
import type { Inquiry, InquiryStatus } from '@/types/property'

export interface InquiryInput {
  name: string
  email: string
  phone: string
  propertyId?: number | null
  message: string
}

export const inquiryService = {
  list(): Promise<Inquiry[]> {
    return api.get<Inquiry[]>('/api/inquiries')
  },
  create(input: InquiryInput): Promise<Inquiry> {
    return api.post<Inquiry>('/api/inquiries', input)
  },
  updateStatus(id: number, status: InquiryStatus): Promise<Inquiry> {
    return api.patch<Inquiry>(`/api/inquiries/${id}`, { status })
  },
}
