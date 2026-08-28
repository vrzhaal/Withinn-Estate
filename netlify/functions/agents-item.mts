import type { Config, Context } from '@netlify/functions'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { agents, properties } from '../../db/schema.js'
import { isResponse, requireAdmin } from './_shared/auth.js'
import { errorResponse, jsonResponse, methodNotAllowed, notFound } from './_shared/http.js'
import { agentInputSchema } from './_shared/schemas.js'
import { serializeAgent } from './_shared/serialize.js'

export default async (req: Request, context: Context) => {
  const gate = await requireAdmin()
  if (isResponse(gate)) return gate

  const id = Number(context.params.id)
  if (!Number.isInteger(id) || id <= 0) return notFound('Agent not found')

  try {
    if (req.method === 'PUT' || req.method === 'PATCH') {
      let payload: unknown
      try {
        payload = await req.json()
      } catch {
        return errorResponse('Invalid JSON body')
      }

      const parsed = agentInputSchema.partial().safeParse(payload)
      if (!parsed.success) {
        return errorResponse(parsed.error.issues.map((issue) => issue.message).join('; '), 422)
      }

      const [row] = await db.update(agents).set(parsed.data).where(eq(agents.id, id)).returning()
      if (!row) return notFound('Agent not found')
      return jsonResponse(serializeAgent(row))
    }

    if (req.method === 'DELETE') {
      // Keep listings intact — they simply lose their assigned agent.
      await db.update(properties).set({ agentId: null }).where(eq(properties.agentId, id))
      await db.delete(agents).where(eq(agents.id, id))
      return new Response(null, { status: 204 })
    }

    return methodNotAllowed()
  } catch (error) {
    console.error('agents-item function failed', error)
    return errorResponse('Could not update the agent.', 500)
  }
}

export const config: Config = { path: '/api/agents/:id' }
