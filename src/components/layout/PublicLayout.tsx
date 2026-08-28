import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './Navbar'
import { SceneBackdrop } from './SceneBackdrop'
import { SceneDirector } from './SceneDirector'
import { Footer } from './Footer'
import { WhatsAppFab } from './WhatsAppFab'
import { ScrollProgress } from './ScrollProgress'
import { scrollToSection, scrollToTop } from '@/hooks/useLenis'

export function PublicLayout() {
  const location = useLocation()
  const scrollTarget = (location.state as { scrollTo?: string } | null)?.scrollTo

  useEffect(() => {
    if (scrollTarget) {
      // Let the incoming route paint before measuring the anchor.
      const timer = window.setTimeout(() => scrollToSection(scrollTarget), 420)
      return () => window.clearTimeout(timer)
    }
    scrollToTop()
  }, [location.pathname, scrollTarget])

  return (
    <div className="relative flex min-h-screen flex-col">
      <SceneBackdrop />
      <SceneDirector />
      <ScrollProgress />
      <Navbar />
      <main className="relative z-[1] flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  )
}
