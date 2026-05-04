import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { LayoutDashboard, CalendarPlus, UserCircle, LogOut, Clock } from 'lucide-react'
import { APP_NAME } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function UserLayout() {
  const { signOut, userProfile } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Beranda' },
    { to: '/booking/new', icon: CalendarPlus, label: 'Booking' },
    { to: '/booking/history', icon: Clock, label: 'Riwayat' },
    { to: '/profile', icon: UserCircle, label: 'Profil' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-primary/20">
      {/* Top header - Mobile & Desktop */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm shadow-black/5">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <span className="text-primary-foreground font-display font-bold text-sm">M</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight hidden sm:block">{APP_NAME}</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-50/80 p-1 rounded-full border border-gray-100">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-sm font-medium text-gray-600 hidden sm:block">
              Halo, {userProfile?.full_name?.split(' ')[0] || 'Pelanggan'}
            </span>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-full hover:bg-gray-100 transition-all text-gray-400 hover:text-red-500 flex items-center gap-2"
              title="Keluar"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium hidden lg:block">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-28 md:pb-12 pt-6 sm:pt-8">
        <Outlet />
      </main>

      {/* Floating Bottom Navigation - Mobile only */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[360px] md:hidden">
        <div className="flex items-center justify-between px-3 py-3 bg-black/95 backdrop-blur-2xl rounded-[2rem] shadow-2xl shadow-black/20 border border-white/10">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center w-[30%] h-14 rounded-2xl transition-all duration-300 relative',
                  isActive
                    ? 'text-primary'
                    : 'text-gray-500 hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("w-5 h-5 transition-transform duration-300", isActive && "scale-110")} />
                  <span className="text-[10px] font-black mt-1.5 uppercase tracking-widest">{item.label}</span>
                  {isActive && (
                    <div className="absolute -bottom-1 w-5 h-1 bg-primary rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
