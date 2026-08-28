import type { Config } from '@netlify/functions'
import { desc, inArray } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { inquiries, properties } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { PROPERTY_STATUSES } from './_shared/schemas.js'
import { toIso } from './_shared/serialize.js'

function monthKey(value: Date): string {
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}`
}

function lastNMonths(count: number): string[] {
  const now = new Date()
  const out: string[] = []
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1))
    out.push(monthKey(date))
  }
  return out
}

function bucket(rows: { createdAt: unknown }[], months: string[]) {
  const counts = new Map(months.map((month) => [month, 0]))
  for (const row of rows) {
    const key = monthKey(new Date(String(row.createdAt)))
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return months.map((month) => ({ month, count: counts.get(month) ?? 0 }))
}

export default async (req: Request) => {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate
  if (req.method !== 'GET') return methodNotAllowed()

  try {
    const [propertyRows, inquiryRows] = await Promise.all([
      db.select().from(properties),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
    ])

    const months = lastNMonths(6)
    const countByStatus = (statuses: string[]) =>
      propertyRows.filter((row) => statuses.includes(row.status)).length

    const recentProperties = [...propertyRows]
      .sort((a, b) => +new Date(String(b.createdAt)) - +new Date(String(a.createdAt)))
      .slice(0, 5)
      .map((row) => ({
        id: row.id,
        title: row.title,
        slug: row.slug,
        status: row.status,
        price: Number(row.price),
        currency: row.currency,
        createdAt: toIso(row.createdAt),
      }))

    const recentInquiryRows = inquiryRows.slice(0, 5)
    const propertyIds = recentInquiryRows
      .map((row) => row.propertyId)
      .filter((id): id is number => !!id)
    const titles = propertyIds.length
      ? await db
          .select({ id: properties.id, title: properties.title })
          .from(properties)
          .where(inArray(properties.id, propertyIds))
      : []

    return jsonResponse({
      totalProperties: propertyRows.length,
      publishedProperties: countByStatus(['published', 'featured']),
      draftProperties: countByStatus(['draft']),
      soldProperties: countByStatus(['sold', 'rented']),
      totalInquiries: inquiryRows.length,
      listingsOverTime: bucket(propertyRows, months),
      inquiriesOverTime: bucket(inquiryRows, months),
      statusBreakdown: PROPERTY_STATUSES.map((status) => ({
        status,
        count: propertyRows.filter((row) => row.status === status).length,
      })),
      recentProperties,
      recentInquiries: recentInquiryRows.map((row) => ({
        id: row.id,
        name: row.name,
        status: row.status,
        propertyTitle: titles.find((item) => item.id === row.propertyId)?.title ?? null,
        createdAt: toIso(row.createdAt),
      })),
    })
  } catch (error) {
    console.error('stats function failed', error)
    return errorResponse('Could not load dashboard statistics.', 500)
  }
}

export const config: Config = { path: '/api/stats' }
