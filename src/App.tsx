import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AuthProvider } from '@/context/AuthProvider'
import { useAuth } from '@/hooks/useAuth'
import { Toaster } from '@/components/ui/sonner'
import type { Role } from '@/types'
import type { ReactNode } from 'react'

// Layouts
import UserLayout from '@/components/layout/UserLayout'
import AdminLayout from '@/components/layout/AdminLayout'
import MechanicLayout from '@/components/layout/MechanicLayout'

// Public pages
import Landing from '@/pages/Landing'
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import ForgotPassword from '@/pages/auth/ForgotPassword'

// Customer pages
import CustomerDashboard from '@/pages/customer/Dashboard'
import NewBooking from '@/pages/customer/NewBooking'
import BookingHistory from '@/pages/customer/BookingHistory'
import BookingDetail from '@/pages/customer/BookingDetail'
import Profile from '@/pages/customer/Profile'

// POS & Inventory
import Kasir from '@/pages/admin/pos/Kasir'
import InvoiceList from '@/pages/admin/pos/InvoiceList'
import InvoiceDetail from '@/pages/admin/pos/InvoiceDetail'
import InventoryList from '@/pages/admin/pos/InventoryList'
import FnbList from '@/pages/admin/pos/FnbList'

// Admin pages
import AdminDashboard from '@/pages/admin/Dashboard'
import BookingList from '@/pages/admin/BookingList'
import AdminNewBooking from '@/pages/admin/AdminNewBooking'
import AdminBookingDetail from '@/pages/admin/AdminBookingDetail'
import MechanicManagement from '@/pages/admin/MechanicManagement'
import ServiceManagement from '@/pages/admin/ServiceManagement'
import CustomerList from '@/pages/admin/CustomerList'

// Mechanic pages
import MechanicDashboard from '@/pages/mechanic/MechanicDashboard'
import MechanicJobDetail from '@/pages/mechanic/MechanicJobDetail'

// Loading component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-display font-bold text-lg">M</span>
        </div>
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  )
}

// Protected route wrapper
function ProtectedRoute({ children, allowedRoles }: { children: ReactNode; allowedRoles: Role[] }) {
  const { userProfile, loading, session } = useAuth()

  if (loading) return <LoadingScreen />
  if (!session || !userProfile) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(userProfile.role)) {
    // Redirect to the correct dashboard based on role
    const roleHome = userProfile.role === 'admin' ? '/admin' : userProfile.role === 'mechanic' ? '/mechanic' : '/dashboard'
    return <Navigate to={roleHome} replace />
  }

  return <>{children}</>
}

// Auto-redirect from public pages if logged in
function PublicRoute({ children }: { children: ReactNode }) {
  const { userProfile, loading, session } = useAuth()

  if (loading) return <LoadingScreen />
  if (session && userProfile) {
    const roleHome = userProfile.role === 'admin' ? '/admin' : userProfile.role === 'mechanic' ? '/mechanic' : '/dashboard'
    return <Navigate to={roleHome} replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

      {/* Customer */}
      <Route element={<ProtectedRoute allowedRoles={['customer']}><UserLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/booking/new" element={<NewBooking />} />
        <Route path="/booking/history" element={<BookingHistory />} />
        <Route path="/booking/:id" element={<BookingDetail />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/bookings" element={<BookingList />} />
        <Route path="/admin/bookings/new" element={<AdminNewBooking />} />
        <Route path="/admin/bookings/:id" element={<AdminBookingDetail />} />
        <Route path="/admin/mechanics" element={<MechanicManagement />} />
        <Route path="/admin/services" element={<ServiceManagement />} />
        <Route path="/admin/customers" element={<CustomerList />} />
        {/* POS & Inventory */}
        <Route path="/admin/pos/kasir" element={<Kasir />} />
        <Route path="/admin/pos/invoices" element={<InvoiceList />} />
        <Route path="/admin/pos/invoice/:id" element={<InvoiceDetail />} />
        <Route path="/admin/pos/inventory" element={<InventoryList />} />
        <Route path="/admin/pos/fnb" element={<FnbList />} />
      </Route>

      {/* Mechanic */}
      <Route element={<ProtectedRoute allowedRoles={['mechanic']}><MechanicLayout /></ProtectedRoute>}>
        <Route path="/mechanic" element={<MechanicDashboard />} />
        <Route path="/mechanic/booking/:id" element={<MechanicJobDetail />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-center" richColors closeButton />
        </AuthProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}

