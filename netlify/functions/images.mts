import type { Config, Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'

/** Serves an uploaded property image back out of Blobs with immutable caching (§33). */
export default async (_req: Request, context: Context) => {
  const key = context.params.key
  if (!key) return new Response('Not found', { status: 404 })

  try {
    const store = getStore('property-images')
    const result = await store.getWithMetadata(decodeURIComponent(key), { type: 'arrayBuffer' })
    if (!result) return new Response('Not found', { status: 404 })

    const contentType = (result.metadata?.contentType as string) || 'application/octet-stream'
    return new Response(result.data as ArrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('images function failed', error)
    return new Response('Not found', { status: 404 })
  }
}

export const config: Config = { path: '/api/images/:key' }
