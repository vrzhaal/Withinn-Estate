import type { Config } from '@netlify/functions'
import { asc } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { agents } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed } from './_shared/http.js'
import { agentInputSchema } from './_shared/schemas.js'
import { serializeAgent } from './_shared/serialize.js'

export default async (req: Request) => {
  try {
    if (req.method === 'GET') {
      const rows = await db.select().from(agents).orderBy(asc(agents.name))
      return jsonResponse(rows.map(serializeAgent))
    }

    if (req.method === 'POST') {
      const gate = await requireAdmin()
      if (isResponse(gate)) return gate

      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = agentInputSchema.safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }

      const [row] = await db.insert(agents).values(parsed.data).returning()
      return jsonResponse(serializeAgent(row), 201)
    }

    return methodNotAllowed()
  } catch (error) {
    console.error('agents function failed', error)
    return errorResponse('Could not load agents.', 500)
  }
}

export const config: Config = { path: '/api/agents' }
