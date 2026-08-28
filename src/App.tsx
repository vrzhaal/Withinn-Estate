import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { PageTransition } from '@/components/layout/PageTransition'
import { CustomCursor } from '@/components/layout/CustomCursor'
import { LoadingScreen } from '@/components/layout/LoadingScreen'
import { LoadingBlock } from '@/components/ui/Spinner'
import { useSmoothScroll } from '@/hooks/useLenis'

import Home from '@/pages/Home'
import Properties from '@/pages/Properties'
import PropertyDetail from '@/pages/PropertyDetail'
import Favorites from '@/pages/Favorites'
import NotFound from '@/pages/NotFound'

// The admin console is a separate bundle — public visitors never download it (§33).
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'))
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))
const AdminProperties = lazy(() => import('@/pages/admin/AdminProperties'))
const AdminPropertyForm = lazy(() => import('@/pages/admin/AdminPropertyForm'))
const AdminInquiries = lazy(() => import('@/pages/admin/AdminInquiries'))
const AdminAgents = lazy(() => import('@/pages/admin/AdminAgents'))
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'))

export default function App() {
  useSmoothScroll()

  return (
    <>
      <LoadingScreen />
      <CustomCursor />

      <PageTransition>
        <Suspense fallback={<LoadingBlock className="min-h-screen" />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/properties" element={<Properties />} />
              {/* SEO-friendly slug URLs (§32) */}
              <Route path="/properties/:slug" element={<PropertyDetail />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route path="properties/new" element={<AdminPropertyForm mode="create" />} />
              <Route path="properties/:id/edit" element={<AdminPropertyForm mode="edit" />} />
              <Route path="inquiries" element={<AdminInquiries />} />
              <Route path="agents" element={<AdminAgents />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </PageTransition>
    </>
  )
}
