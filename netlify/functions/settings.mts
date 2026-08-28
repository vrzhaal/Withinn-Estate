import type { Config } from '@netlify/functions'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { settings } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { settingsInputSchema } from './_shared/schemas.js'

/**
 * Defaults for an unseeded table. The WhatsApp number lives here (§12) so it is
 * configured in exactly one place and editable from the admin console.
 */
const DEFAULTS = {
  companyName: 'Property Agency & Management',
  logoUrl: '',
  phone: '+62 811 1112 2200',
  whatsapp: '+62 811 1112 2200',
  email: 'hello@propertyagency.example',
  address: 'Jl. Petitenget No. 21, Seminyak, Bali, Indonesia',
  instagram: 'https://instagram.com/propertyagency',
  facebook: 'https://facebook.com/propertyagency',
  youtube: 'https://youtube.com/@propertyagency',
  defaultCurrency: 'IDR',
  seoTitle: 'Property Agency & Management',
  seoDescription:
    'Exceptional properties, thoughtfully managed. Villas, residences and estates across Indonesia.',
}

function serialize(row: Record<string, unknown>) {
  return {
    id: row.id,
    companyName: row.companyName,
    logoUrl: row.logoUrl,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    address: row.address,
    instagram: row.instagram,
    facebook: row.facebook,
    youtube: row.youtube,
    defaultCurrency: row.defaultCurrency,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  }
}

export default async (req: Request) => {
  try {
    if (req.method === 'GET') {
      const rows = await db.select().from(settings).limit(1)
      if (!rows.length) return jsonResponse({ id: 0, ...DEFAULTS })
      return jsonResponse(serialize(rows[0]))
    }

    if (req.method === 'PUT') {
      const gate = await requireAdmin()
      if (isResponse(gate)) return gate

      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = settingsInputSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }

      const existing = await db.select().from(settings).limit(1)
      if (existing.length) {
        const [row] = await db
          .update(settings)
          .set({ ...parsed.data, updatedAt: new Date() })
          .where(eq(settings.id, existing[0].id))
          .returning()
        return jsonResponse(serialize(row))
      }

      const [row] = await db.insert(settings).values(parsed.data).returning()
      return jsonResponse(serialize(row))
    }

    return methodNotAllowed()
  } catch (error) {
    console.error('settings function failed', error)
    return errorResponse('Could not load settings.', 500)
  }
}

export const config: Config = { path: '/api/settings' }
