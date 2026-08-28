import type { Config, Context } from '@netlify/functions'
import { and, eq, ne } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { agents, properties, propertyFeatures, propertyImages } from '../../db/schema.js'
import { isAdmin, isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed, notFound } from './_shared/http.js'
import { PUBLIC_STATUSES, propertyPatchSchema } from './_shared/schemas.js'
import { serializeProperty } from './_shared/serialize.js'

/** Resolves by numeric id or SEO slug, so `/properties/luxury-villa-seminyak` works (§32). */
async function findProperty(idOrSlug: string) {
  const numeric = Number(idOrSlug)
  const rows = Number.isInteger(numeric) && numeric > 0
    ? await db.select().from(properties).where(eq(properties.id, numeric)).limit(1)
    : await db.select().from(properties).where(eq(properties.slug, idOrSlug)).limit(1)
  return rows[0] ?? null
}

async function hydrateOne(row: any) {
  const [images, features, agentRows] = await Promise.all([
    db.select().from(propertyImages).where(eq(propertyImages.propertyId, row.id)),
    db.select().from(propertyFeatures).where(eq(propertyFeatures.propertyId, row.id)),
    row.agentId
      ? db.select().from(agents).where(eq(agents.id, row.agentId)).limit(1)
      : Promise.resolve([]),
  ])
  return serializeProperty(row, images, features, agentRows[0] ?? null)
}

export default async (req: Request, context: Context) => {
  const idOrSlug = context.params.id
  if (!idOrSlug) return notFound('Property not found')

  try {
    const row = await findProperty(idOrSlug)

    if (req.method === 'GET') {
      if (!row) return notFound('Property not found')
      // Hidden listings 404 rather than 403 so their existence never leaks (§31).
      if (!(PUBLIC_STATUSES as readonly string[]).includes(row.status) && !(await isAdmin())) {
        return notFound('Property not found')
      }
      return jsonResponse(await hydrateOne(row))
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const gate = await requireAdmin()
      if (isResponse(gate)) return gate
      if (!row) return notFound('Property not found')

      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = propertyPatchSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }
      const input = parsed.data

      if (input.slug && input.slug !== row.slug) {
        const clash = await db
          .select()
          .from(properties)
          .where(and(eq(properties.slug, input.slug), ne(properties.id, row.id)))
          .limit(1)
        if (clash.length) return errorResponse('A property with that slug already exists.', 409)
      }

      const updates: Record<string, unknown> = { updatedAt: new Date() }
      for (const key of [
        'title',
        'slug',
        'description',
        'currency',
        'location',
        'address',
        'propertyType',
        'status',
        'bedrooms',
        'bathrooms',
        'landSize',
        'buildingSize',
        'parking',
        'yearBuilt',
        'certificate',
        'featured',
        'latitude',
        'longitude',
        'whatsappOverride',
        'seoTitle',
        'seoDescription',
        'agentId',
      ] as const) {
        if (key in input) updates[key] = (input as Record<string, unknown>)[key]
      }
      if (input.price !== undefined) updates.price = String(input.price)

      const [updated] = await db
        .update(properties)
        .set(updates)
        .where(eq(properties.id, row.id))
        .returning()

      if (input.features) {
        await db.delete(propertyFeatures).where(eq(propertyFeatures.propertyId, row.id))
        if (input.features.length) {
          await db
            .insert(propertyFeatures)
            .values(input.features.map((feature) => ({ propertyId: row.id, feature })))
        }
      }

      if (input.images) {
        await db.delete(propertyImages).where(eq(propertyImages.propertyId, row.id))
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
      }

      return jsonResponse(await hydrateOne(updated))
    }

    if (req.method === 'DELETE') {
      const gate = await requireAdmin()
      if (isResponse(gate)) return gate
      if (!row) return notFound('Property not found')
      await db.delete(properties).where(eq(properties.id, row.id))
      return new Response(null, { status: 204 })
    }

    return methodNotAllowed()
  } catch (error) {
    console.error('properties-item function failed', error)
    return errorResponse('Could not process the property request.', 500)
  }
}

export const config: Config = { path: '/api/properties/:id' }
