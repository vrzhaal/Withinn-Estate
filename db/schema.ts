import {
  boolean,
  doublePrecision,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const agents = pgTable('agents', {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull().default(''),
  whatsapp: text().notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  bio: text().notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const properties = pgTable('properties', {
  id: serial().primaryKey(),
  title: text().notNull(),
  slug: text().notNull().unique(),
  description: text().notNull().default(''),
  price: numeric({ precision: 16, scale: 2 }).notNull(),
  currency: text().notNull().default('IDR'),
  location: text().notNull(),
  address: text().notNull().default(''),
  propertyType: text('property_type').notNull().default('villa'),
  status: text().notNull().default('draft'),
  bedrooms: integer().notNull().default(0),
  bathrooms: integer().notNull().default(0),
  landSize: integer('land_size').notNull().default(0),
  buildingSize: integer('building_size').notNull().default(0),
  parking: integer().notNull().default(0),
  yearBuilt: integer('year_built'),
  certificate: text().notNull().default('SHM'),
  featured: boolean().notNull().default(false),
  latitude: doublePrecision(),
  longitude: doublePrecision(),
  whatsappOverride: text('whatsapp_override').notNull().default(''),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  agentId: integer('agent_id').references(() => agents.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const propertyImages = pgTable('property_images', {
  id: serial().primaryKey(),
  propertyId: integer('property_id')
    .notNull()
    .references(() => properties.id, { onDelete: 'cascade' }),
  imageUrl: text('image_url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isFeatured: boolean('is_featured').notNull().default(false),
})

export const propertyFeatures = pgTable('property_features', {
  id: serial().primaryKey(),
  propertyId: integer('property_id')
    .notNull()
    .references(() => properties.id, { onDelete: 'cascade' }),
  feature: text().notNull(),
})

export const inquiries = pgTable('inquiries', {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull().default(''),
  propertyId: integer('property_id').references(() => properties.id),
  message: text().notNull().default(''),
  status: text().notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const settings = pgTable('settings', {
  id: serial().primaryKey(),
  companyName: text('company_name').notNull().default('Property Agency & Management'),
  logoUrl: text('logo_url').notNull().default(''),
  phone: text().notNull().default(''),
  whatsapp: text().notNull().default(''),
  email: text().notNull().default(''),
  address: text().notNull().default(''),
  instagram: text().notNull().default(''),
  facebook: text().notNull().default(''),
  youtube: text().notNull().default(''),
  defaultCurrency: text('default_currency').notNull().default('IDR'),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
