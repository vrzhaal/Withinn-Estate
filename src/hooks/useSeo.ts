import { useEffect } from 'react'

interface SeoOptions {
  title: string
  description?: string
  image?: string
  type?: string
  canonicalPath?: string
}

function upsertMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/** Dynamic title / description / Open Graph tags (§32). */
export function useSeo({ title, description, image, type = 'website', canonicalPath }: SeoOptions): void {
  useEffect(() => {
    document.title = title

    if (description) {
      upsertMeta('meta[name="description"]', 'name', 'description', description)
      upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)
      upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    }

    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type)
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image')

    if (image) {
      upsertMeta('meta[property="og:image"]', 'property', 'og:image', image)
      upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image)
    }

    const url = `${window.location.origin}${canonicalPath ?? window.location.pathname}`
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', url)

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = url
  }, [title, description, image, type, canonicalPath])
}
