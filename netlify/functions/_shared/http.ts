export function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status)
}

export function notFound(message = 'Not found'): Response {
  return errorResponse(message, 404)
}

export function methodNotAllowed(): Response {
  return errorResponse('Method not allowed', 405)
}
