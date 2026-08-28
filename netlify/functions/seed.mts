import type { Config } from '@netlify/functions'
import { db } from '../../db/index.js'
import {
  agents,
  properties,
  propertyFeatures,
  propertyImages,
  settings,
} from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { SEED_AGENTS, SEED_PROPERTIES, SEED_SETTINGS } from './_shared/seed-data.js'

/**
 * One-time bootstrap that writes the sample portfolio (§35) into Postgres.
 * Admin-only, and refuses to run once any property exists so it can never
 * clobber real data.
 */
export default async (req: Request) => {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate
  if (req.method !== 'POST') return methodNotAllowed()

  try {
    const existing = await db.select({ id: properties.id }).from(properties).limit(1)
    if (existing.length) {
      return errorResponse('Database already contains properties — seeding skipped.', 409)
    }

    const agentRows = await db.insert(agents).values(SEED_AGENTS).returning()
    const agentIdByEmail = new Map(agentRows.map((row) => [row.email, row.id]))

    for (const seed of SEED_PROPERTIES) {
      const { agentEmail, features, images, price, ...rest } = seed as typeof seed & {
        agentEmail: string
        features: string[]
        images: string[]
        price: number
      }

      const [row] = await db
        .insert(properties)
        .values({
          ...rest,
          price: String(price),
          agentId: agentIdByEmail.get(agentEmail) ?? null,
        })
        .returning()

      if (features.length) {
        await db
          .insert(propertyFeatures)
          .values(features.map((feature) => ({ propertyId: row.id, feature })))
      }

      if (images.length) {
        await db.insert(propertyImages).values(
          images.map((imageUrl, index) => ({
            propertyId: row.id,
            imageUrl,
            sortOrder: index,
            isFeatured: index === 0,
          })),
        )
      }
    }

    const existingSettings = await db.select({ id: settings.id }).from(settings).limit(1)
    if (!existingSettings.length) {
      await db.insert(settings).values(SEED_SETTINGS)
    }

    return jsonResponse({
      seeded: true,
      properties: SEED_PROPERTIES.length,
      agents: agentRows.length,
    })
  } catch (error) {
    console.error('seed function failed', error)
    return errorResponse('Could not seed the database.', 500)
  }
}

export const config: Config = { path: '/api/seed' }
