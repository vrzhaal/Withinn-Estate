import type { Config } from '@netlify/functions'
import { and, asc, desc, eq, gte, ilike, inArray, lte, or } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { agents, properties, propertyFeatures, propertyImages } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { PUBLIC_STATUSES, propertyInputSchema } from './_shared/schemas.js'
import { serializeProperty } from './_shared/serialize.js'

/** Batch-loads images, features and agents for a page of listings. */
async function hydrate(rows: any[]) {
  if (!rows.length) return []
  const ids = rows.map((row: any) => row.id as number)

  const [images, features, agentRows] = await Promise.all([
    db.select().from(propertyImages).where(inArray(propertyImages.propertyId, ids)),
    db.select().from(propertyFeatures).where(inArray(propertyFeatures.propertyId, ids)),
    db.select().from(agents),
  ])

  return rows.map((row: any) =>
    serializeProperty(
      row,
      images.filter((image) => image.propertyId === row.id),
      features.filter((feature) => feature.propertyId === row.id),
      agentRows.find((agent) => agent.id === row.agentId) ?? null,
    ),
  )
}

async function list(req: Request) {
  const url = new URL(req.url)
  const includeAll = url.searchParams.get('includeAll') === 'true'

  if (includeAll) {
    const gate = await requireAdmin()
    if (isResponse(gate)) return gate
  }

  const conditions: any[] = []
  const status = url.searchParams.get('status')

  if (includeAll) {
    if (status) conditions.push(eq(properties.status, status))
  } else if (status && (PUBLIC_STATUSES as readonly string[]).includes(status)) {
    conditions.push(eq(properties.status, status))
  } else {
    conditions.push(inArray(properties.status, [...PUBLIC_STATUSES]))
  }

  const propertyType = url.searchParams.get('propertyType')
  if (propertyType) conditions.push(eq(properties.propertyType, propertyType))

  const location = url.searchParams.get('location')
  if (location) conditions.push(ilike(properties.location, `%${location}%`))

  const minPrice = url.searchParams.get('minPrice')
  if (minPrice) conditions.push(gte(properties.price, minPrice))

  const maxPrice = url.searchParams.get('maxPrice')
  if (maxPrice) conditions.push(lte(properties.price, maxPrice))

  const bedrooms = url.searchParams.get('bedrooms')
  if (bedrooms) conditions.push(gte(properties.bedrooms, Number(bedrooms)))

  const bathrooms = url.searchParams.get('bathrooms')
  if (bathrooms) conditions.push(gte(properties.bathrooms, Number(bathrooms)))

  const q = url.searchParams.get('q')
  if (q) {
    conditions.push(
      or(ilike(properties.title, `%${q}%`), ilike(properties.location, `%${q}%`)) as any,
    )
  }

  const sort = url.searchParams.get('sort') ?? 'newest'
  const orderBy =
    sort === 'price-asc'
      ? [asc(properties.price)]
      : sort === 'price-desc'
        ? [desc(properties.price)]
        : sort === 'featured'
          ? [desc(properties.featured), desc(properties.price)]
          : [desc(properties.createdAt)]

  const rows = await db
    .select()
    .from(properties)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...orderBy)

  return jsonResponse(await hydrate(rows))
}

async function create(req: Request) {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate

  let payload: unknown
  try {
    payload = await req.json()
  } catch {
    return errorResponse('Invalid JSON body')
  }

  const parsed = propertyInputSchema.safeParse(payload)
  if (!parsed.success) {
    return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
  }
  const input = parsed.data

  const clash = await db.select().from(properties).where(eq(properties.slug, input.slug)).limit(1)
  if (clash.length) return errorResponse('A property with that slug already exists.', 409)

  const [row] = await db
    .insert(properties)
    .values({
      title: input.title,
      slug: input.slug,
      description: input.description,
      price: String(input.price),
      currency: input.currency,
      location: input.location,
      address: input.address,
      propertyType: input.propertyType,
      status: input.status,
      bedrooms: input.bedrooms,
      bathrooms: input.bathrooms,
      landSize: input.landSize,
      buildingSize: input.buildingSize,
      parking: input.parking,
      yearBuilt: input.yearBuilt,
      certificate: input.certificate,
      featured: input.featured,
      latitude: input.latitude,
      longitude: input.longitude,
      whatsappOverride: input.whatsappOverride,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      agentId: input.agentId,
    })
    .returning()

  if (input.features.length) {
    await db
      .insert(propertyFeatures)
      .values(input.features.map((feature) => ({ propertyId: row.id, feature })))
  }
  if (input.images.length) {
    await db.insert(propertyImages).values(
      input.images.map((image) => ({
        propertyId: row.id,
        imageUrl: image.imageUrl,
        sortOrder: image.sortOrder,
        isFeatured: image.isFeatured,
      })),
    )
  }

  const [hydrated] = await hydrate([row])
  return jsonResponse(hydrated, 201)
}

export default async (req: Request) => {
  try {
    if (req.method === 'GET') return await list(req)
    if (req.method === 'POST') return await create(req)
    return methodNotAllowed()
  } catch (error) {
    console.error('properties function failed', error)
    return errorResponse('Could not load properties. Is the database provisioned?', 500)
  }
}

export const config: Config = { path: '/api/properties' }
