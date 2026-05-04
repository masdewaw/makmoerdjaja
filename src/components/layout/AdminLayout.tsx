import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import {
  LayoutDashboard, CalendarDays, Users, Wrench, UserCog,
  LogOut, Menu, X, ShoppingCart, Receipt, Package, Coffee
} from 'lucide-react'
import { APP_NAME } from '@/lib/constants'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const sidebarItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/bookings', icon: CalendarDays, label: 'Booking' },
  { to: '/admin/pos/kasir', icon: ShoppingCart, label: 'Kasir POS' },
  { to: '/admin/pos/invoices', icon: Receipt, label: 'Invoice' },
  { to: '/admin/pos/inventory', icon: Package, label: 'Inventory' },
  { to: '/admin/pos/fnb', icon: Coffee, label: 'Menu F&B' },
  { to: '/admin/mechanics', icon: UserCog, label: 'Mekanik' },
  { to: '/admin/services', icon: Wrench, label: 'Layanan' },
  { to: '/admin/customers', icon: Users, label: 'Pelanggan' },
]

export default function AdminLayout() {
  const { signOut, userProfile } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex selection:bg-primary/20 selection:text-foreground">
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed md:sticky top-0 left-0 z-50 h-screen w-64 border-r border-gray-100 bg-white flex flex-col transition-transform duration-300 shadow-xl shadow-black/5 md:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <span className="text-primary-foreground font-display font-bold text-xl">M</span>
            </div>
            <div>
              <span className="font-display font-bold tracking-tight block leading-tight">{APP_NAME}</span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-primary">Admin Panel</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-xl hover:bg-gray-50 md:hidden text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-5 py-4 rounded-xl text-xs font-black uppercase tracking-[0.15em] transition-all duration-300 group relative overflow-hidden',
                    isActive
                      ? 'bg-black text-white shadow-2xl shadow-black/20'
                      : 'text-gray-400 hover:bg-gray-100 hover:text-gray-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-colors", 
                      isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-600"
                    )} />
                    {item.label}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
        </nav>

        {/* User info + logout */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
              <span className="text-primary font-bold">
                {userProfile?.full_name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-gray-900">{userProfile?.full_name}</p>
              <p className="text-xs text-gray-500 font-medium">Administrator</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 overflow-x-hidden">
        {/* Top bar for mobile */}
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/80 backdrop-blur-xl md:hidden">
          <div className="flex items-center h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="ml-3 flex items-center gap-2">
               <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-display font-bold text-xs">M</span>
               </div>
               <span className="font-display font-bold">{APP_NAME}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 w-full max-w-7xl mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
