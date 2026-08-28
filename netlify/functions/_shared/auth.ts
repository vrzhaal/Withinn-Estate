import { getUser } from '@netlify/identity'

export interface AdminUser {
  id: string
  email: string
  roles: string[]
}

/**
 * Admin gate for every mutating endpoint (§31). Returns the user, or a ready
 * 401 Response the caller can return directly — public visitors can never reach
 * admin functionality even if they discover the URL.
 */
export async function requireAdmin(): Promise<AdminUser | Response> {
  const user = await getUser()
  if (!user || !user.roles?.includes('admin')) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized — administrator access required.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    )
  }
  return { id: user.id, email: user.email, roles: user.roles }
}

/** Narrows the `AdminUser | Response` union returned by `requireAdmin`. */
export function isResponse(value: unknown): value is Response {
  return value instanceof Response
}

/** True when the caller is an authenticated admin, without producing a 401. */
export async function isAdmin(): Promise<boolean> {
  const user = await getUser()
  return Boolean(user?.roles?.includes('admin'))
}
