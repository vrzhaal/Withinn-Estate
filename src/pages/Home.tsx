import { useMemo } from 'react'
import { Hero } from '@/components/home/Hero'
import { Services } from '@/components/home/Services'
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel'
import { About } from '@/components/home/About'
import { PropertyMap } from '@/components/home/PropertyMap'
import { ContactSection } from '@/components/home/ContactSection'
import { useProperties } from '@/hooks/useProperties'
import { useSeo } from '@/hooks/useSeo'
import { useSettings } from '@/context/SettingsProvider'

export default function Home() {
  const { settings } = useSettings()
  const { properties, loading } = useProperties({ publicOnly: true, sort: 'featured' })

  useSeo({
    title: `${settings.seoTitle || settings.companyName} — Exceptional Properties, Thoughtfully Managed`,
    description: settings.seoDescription,
    canonicalPath: '/',
  })

  // Prefer explicitly featured listings, then top up with the rest.
  const featured = useMemo(() => {
    const flagged = properties.filter((p) => p.featured || p.status === 'featured')
    const rest = properties.filter((p) => !flagged.includes(p))
    return [...flagged, ...rest].slice(0, 8)
  }, [properties])

  return (
    <>
      <Hero />
      <Services />
      <FeaturedCarousel properties={featured} loading={loading} />
      <About />
      <PropertyMap properties={properties} />
      <ContactSection properties={properties} />
    </>
  )
}
