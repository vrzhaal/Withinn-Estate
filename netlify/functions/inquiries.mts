import type { Config } from '@netlify/functions'
import { desc, eq, inArray } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { inquiries, properties } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { inquiryInputSchema } from './_shared/schemas.js'
import { toIso } from './_shared/serialize.js'

export default async (req: Request) => {
  try {
    if (req.method === 'GET') {
      const gate = await requireAdmin()
      if (isResponse(gate)) return gate

      const rows = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt))
      const propertyIds = rows.map((row) => row.propertyId).filter((id): id is number => !!id)
      const titles = propertyIds.length
        ? await db
            .select({ id: properties.id, title: properties.title })
            .from(properties)
            .where(inArray(properties.id, propertyIds))
        : []

      return jsonResponse(
        rows.map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          phone: row.phone,
          propertyId: row.propertyId,
          propertyTitle: titles.find((item) => item.id === row.propertyId)?.title ?? null,
          message: row.message,
          status: row.status,
          createdAt: toIso(row.createdAt),
        })),
      )
    }

    if (req.method === 'POST') {
      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = inquiryInputSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }
      const input = parsed.data

      let propertyId: number | null = input.propertyId ?? null
      let propertyTitle: string | null = null
      if (propertyId) {
        const found = await db
          .select({ id: properties.id, title: properties.title })
          .from(properties)
          .where(eq(properties.id, propertyId))
          .limit(1)
        if (!found.length) {
          propertyId = null
        } else {
          propertyTitle = found[0].title
        }
      }

      const [row] = await db
        .insert(inquiries)
        .values({
          name: input.name,
          email: input.email,
          phone: input.phone,
          propertyId,
          message: input.message,
          status: 'new',
        })
        .returning()

      return jsonResponse({ ...row, propertyTitle, createdAt: toIso(row.createdAt) }, 201)
    }

    return methodNotAllowed()
  } catch (error) {
    console.error('inquiries function failed', error)
    return errorResponse('Could not process the inquiry.', 500)
  }
}

export const config: Config = { path: '/api/inquiries' }
