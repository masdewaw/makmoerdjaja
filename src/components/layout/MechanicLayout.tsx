import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { LogOut } from 'lucide-react'
import { APP_NAME } from '@/lib/constants'

export default function MechanicLayout() {
  const { signOut, userProfile } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm shadow-black/5">
        <div className="max-w-5xl mx-auto flex h-16 items-center justify-between px-6">
          <NavLink to="/mechanic" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <span className="text-primary-foreground font-display font-bold text-xl">M</span>
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight block leading-tight">{APP_NAME}</span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-primary">Mekanik</span>
            </div>
          </NavLink>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-600 hidden sm:block">
              Halo, {userProfile?.full_name?.split(' ')[0]}
            </span>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-full hover:bg-gray-100 transition-all text-gray-400 hover:text-red-500"
              title="Keluar"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  )
}
