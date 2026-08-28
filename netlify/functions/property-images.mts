import type { Config, Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'
import { asc, eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { properties, propertyImages } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed, notFound } from './_shared/http.js'
import { imageMutationSchema, imageUploadSchema } from './_shared/schemas.js'

/** Upload guards required by §31. */
const MAX_BYTES = 4 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

const STORE = 'property-images'

function listImages(propertyId: number) {
  return db
    .select()
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, propertyId))
    .orderBy(asc(propertyImages.sortOrder))
}

export default async (req: Request, context: Context) => {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate

  const propertyId = Number(context.params.id)
  if (!Number.isInteger(propertyId) || propertyId <= 0) return notFound('Property not found')

  try {
    const owner = await db.select().from(properties).where(eq(properties.id, propertyId)).limit(1)
    if (!owner.length) return notFound('Property not found')

    if (req.method === 'POST') {
      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = imageUploadSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }
      const { filename, contentType, dataBase64 } = parsed.data

      if (!ALLOWED_TYPES.has(contentType)) {
        return errorResponse('Unsupported image type. Use JPEG, PNG, WEBP or AVIF.', 415)
      }

      const binary = Buffer.from(dataBase64, 'base64')
      if (binary.byteLength === 0) return errorResponse('Empty image payload', 422)
      if (binary.byteLength > MAX_BYTES) {
        return errorResponse('Image exceeds the 4MB upload limit.', 413)
      }

      const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80)
      const key = `${propertyId}/${crypto.randomUUID()}-${safeName}`

      const store = getStore(STORE)
      await store.set(key, new Blob([binary], { type: contentType }), {
        metadata: { contentType },
      })

      const existing = await listImages(propertyId)
      const [row] = await db
        .insert(propertyImages)
        .values({
          propertyId,
          imageUrl: `/api/images/${encodeURIComponent(key)}`,
          sortOrder: existing.length,
          isFeatured: existing.length === 0,
        })
        .returning()

      return jsonResponse(row, 201)
    }

    if (req.method === 'PATCH') {
      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = imageMutationSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }
      const { order, featuredImageId } = parsed.data

      if (order) {
        await Promise.all(
          order.map((imageId, index) =>
            db
              .update(propertyImages)
              .set({ sortOrder: index })
              .where(eq(propertyImages.id, imageId)),
          ),
        )
      }

      if (featuredImageId) {
        await db
          .update(propertyImages)
          .set({ isFeatured: false })
          .where(eq(propertyImages.propertyId, propertyId))
        await db
          .update(propertyImages)
          .set({ isFeatured: true })
          .where(eq(propertyImages.id, featuredImageId))
      }

      return jsonResponse(await listImages(propertyId))
    }

    if (req.method === 'DELETE') {
      const imageId = Number(context.params.imageId)
      if (!Number.isInteger(imageId) || imageId <= 0) return notFound('Image not found')

      const rows = await db
        .select()
        .from(propertyImages)
        .where(eq(propertyImages.id, imageId))
        .limit(1)
      const image = rows[0]
      if (!image || image.propertyId !== propertyId) return notFound('Image not found')

      // Uploaded images live in Blobs; remote (seeded) URLs have nothing to clean up.
      const prefix = '/api/images/'
      if (image.imageUrl.startsWith(prefix)) {
        const key = decodeURIComponent(image.imageUrl.slice(prefix.length))
        try {
          await getStore(STORE).delete(key)
        } catch (error) {
          console.warn('Could not delete blob', key, error)
        }
      }

      await db.delete(propertyImages).where(eq(propertyImages.id, imageId))
      return new Response(null, { status: 204 })
    }

    if (req.method === 'GET') return jsonResponse(await listImages(propertyId))

    return methodNotAllowed()
  } catch (error) {
    console.error('property-images function failed', error)
    return errorResponse('Could not process the image request.', 500)
  }
}

export const config: Config = {
  path: ['/api/properties/:id/images', '/api/properties/:id/images/:imageId'],
}
