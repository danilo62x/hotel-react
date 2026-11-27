import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Public site (navbar + footer)
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const RoomsPage = lazy(() => import('@/pages/public/RoomsPage'))
const RoomDetailPage = lazy(() => import('@/pages/public/RoomDetailPage'))
const AmenitiesPage = lazy(() => import('@/pages/public/AmenitiesPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Auth (blank layout)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage'))

// App (authenticated PMS)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const ReservationsPage = lazy(() => import('@/pages/app/ReservationsPage'))
const RoomMapPage = lazy(() => import('@/pages/app/RoomMapPage'))
const CheckinPage = lazy(() => import('@/pages/app/CheckinPage'))
const GuestsPage = lazy(() => import('@/pages/app/GuestsPage'))
const RatesPage = lazy(() => import('@/pages/app/RatesPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Hotel — Reservas & PMS'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/quartos" element={<RoomsPage />} />
          <Route path="/quartos/:slug" element={<RoomDetailPage />} />
          <Route path="/comodidades" element={<AmenitiesPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Auth (blank layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />

        {/* App (guarded, sidebar layout) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="reservas" element={<ReservationsPage />} />
          <Route path="mapa" element={<RoomMapPage />} />
          <Route path="checkin" element={<CheckinPage />} />
          <Route path="hospedes" element={<GuestsPage />} />
          <Route path="tarifas" element={<RatesPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
