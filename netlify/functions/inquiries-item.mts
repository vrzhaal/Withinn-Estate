import type { Config, Context } from '@netlify/functions'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { inquiries, properties } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed, notFound } from './_shared/http.js'
import { inquiryStatusSchema } from './_shared/schemas.js'
import { toIso } from './_shared/serialize.js'

export default async (req: Request, context: Context) => {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate

  if (req.method !== 'PATCH') return methodNotAllowed()

  const id = Number(context.params.id)
  if (!Number.isInteger(id) || id <= 0) return notFound('Inquiry not found')

  try {
    let payload: unknown
    try {
      payload = await req.json()
    } catch {
      return errorResponse('Invalid JSON body')
    }

    const parsed = inquiryStatusSchema.safeParse(payload)
    if (!parsed.success) {
      return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
    }

    const [row] = await db
      .update(inquiries)
      .set({ status: parsed.data.status })
      .where(eq(inquiries.id, id))
      .returning()

    if (!row) return notFound('Inquiry not found')

    const titles = row.propertyId
      ? await db
          .select({ title: properties.title })
          .from(properties)
          .where(eq(properties.id, row.propertyId))
          .limit(1)
      : []

    return jsonResponse({
      ...row,
      propertyTitle: titles[0]?.title ?? null,
      createdAt: toIso(row.createdAt),
    })
  } catch (error) {
    console.error('inquiries-item function failed', error)
    return errorResponse('Could not update the inquiry.', 500)
  }
}

export const config: Config = { path: '/api/inquiries/:id' }
