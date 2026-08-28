import { z } from 'zod'

export const PROPERTY_TYPES = ['villa', 'house', 'apartment', 'estate', 'land', 'commercial'] as const
export const PROPERTY_STATUSES = [
  'draft',
  'published',
  'featured',
  'sold',
  'rented',
  'archived',
] as const
/** Statuses a visitor without an admin role is allowed to see. */
export const PUBLIC_STATUSES = ['published', 'featured', 'sold', 'rented'] as const
export const INQUIRY_STATUSES = ['new', 'contacted', 'follow-up', 'closed'] as const

export const propertyImageSchema = z.object({
  imageUrl: z.string().min(1).max(2000),
  sortOrder: z.number().int().min(0).max(200),
  isFeatured: z.boolean(),
})

export const propertyInputSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase words separated by hyphens'),
  description: z.string().max(8000).default(''),
  price: z.number().min(0).max(1e15),
  currency: z.string().min(1).max(8).default('IDR'),
  location: z.string().min(2).max(200),
  address: z.string().max(300).default(''),
  propertyType: z.enum(PROPERTY_TYPES),
  status: z.enum(PROPERTY_STATUSES),
  bedrooms: z.number().int().min(0).max(100).default(0),
  bathrooms: z.number().int().min(0).max(100).default(0),
  landSize: z.number().int().min(0).max(10_000_000).default(0),
  buildingSize: z.number().int().min(0).max(10_000_000).default(0),
  parking: z.number().int().min(0).max(100).default(0),
  yearBuilt: z.number().int().min(1800).max(2200).nullable().default(null),
  certificate: z.string().max(60).default('SHM'),
  featured: z.boolean().default(false),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  whatsappOverride: z.string().max(40).default(''),
  seoTitle: z.string().max(200).default(''),
  seoDescription: z.string().max(400).default(''),
  agentId: z.number().int().positive().nullable().default(null),
  features: z.array(z.string().min(1).max(60)).max(60).default([]),
  images: z.array(propertyImageSchema).max(40).default([]),
})

export const propertyPatchSchema = propertyInputSchema.partial()

export const inquiryInputSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).default(''),
  propertyId: z.number().int().positive().nullable().optional(),
  message: z.string().min(2).max(4000),
})

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
})

export const settingsInputSchema = z.object({
  companyName: z.string().min(1).max(200),
  logoUrl: z.string().max(2000).default(''),
  phone: z.string().max(40).default(''),
  whatsapp: z.string().max(40).default(''),
  email: z.string().max(200).default(''),
  address: z.string().max(400).default(''),
  instagram: z.string().max(400).default(''),
  facebook: z.string().max(400).default(''),
  youtube: z.string().max(400).default(''),
  defaultCurrency: z.string().min(1).max(8).default('IDR'),
  seoTitle: z.string().max(200).default(''),
  seoDescription: z.string().max(400).default(''),
})

export const agentInputSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).default(''),
  whatsapp: z.string().max(40).default(''),
  photoUrl: z.string().max(2000).default(''),
  bio: z.string().max(2000).default(''),
})

export const imageUploadSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().min(3).max(100),
  dataBase64: z.string().min(1),
})

export const imageMutationSchema = z.object({
  order: z.array(z.number().int().positive()).max(40).optional(),
  featuredImageId: z.number().int().positive().optional(),
})
