import { useAuth } from '@/hooks/useAuth'
import { useCustomerBookings } from '@/hooks/useBookings'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import BookingCard from '@/components/booking/BookingCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarPlus, Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CustomerDashboard() {
  const { userProfile } = useAuth()
  const { data: bookings = [], isLoading: loading } = useCustomerBookings(userProfile?.id || '')

  useRealtimeBooking()

  const activeBookings = bookings.filter((b) =>
    ['pending', 'confirmed', 'in_progress'].includes(b.status)
  )
  const completedBookings = bookings.filter((b) =>
    ['done', 'cancelled'].includes(b.status)
  )

  return (
    <div className="space-y-10 pb-20 md:pb-10">
      {/* Greeting */}
      <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10">
          <h1 className="font-display font-black text-3xl md:text-4xl text-gray-900 tracking-tight leading-tight">
            Halo, <br className="sm:hidden" /> {userProfile?.full_name?.split(' ')[0]} <span className="inline-block hover:animate-wiggle">👋</span>
          </h1>
          <p className="text-gray-500 mt-3 text-lg font-medium">
            Pantau status perbaikan motor Anda secara real-time.
          </p>
        </div>
      </div>

      {/* Quick action */}
      <Link to="/booking/new" className="block transform hover:scale-[1.02] transition-all duration-300">
        <Button className="w-full h-16 rounded-[1.5rem] gap-3 text-lg font-black shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all bg-black text-white border-none group">
          <CalendarPlus className="w-6 h-6 text-primary group-hover:rotate-12 transition-transform" />
          BOOKING JADWAL SERVICE
        </Button>
      </Link>

      {/* Active bookings */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display font-semibold text-lg text-gray-900">Booking Aktif</h2>
          {activeBookings.length > 0 && (
            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
              {activeBookings.length} Aktif
            </span>
          )}
        </div>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-32 rounded-2xl bg-gray-100/80" />
            ))}
          </div>
        ) : activeBookings.length > 0 ? (
          <div className="space-y-4">
            {activeBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-16 text-center bg-white rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-5 shadow-inner border border-gray-100/50 relative z-10">
              <Inbox className="w-7 h-7 text-gray-400" strokeWidth={1.5} />
            </div>
            <p className="text-gray-600 font-medium text-base relative z-10">Belum ada jadwal service aktif</p>
            <p className="text-gray-400 text-sm mt-1 mb-6 max-w-[200px] leading-relaxed relative z-10">Pesan jadwal sekarang untuk merawat motor Anda.</p>
            <Link to="/booking/new" className="relative z-10">
              <Button variant="outline" className="h-11 rounded-xl border-gray-200 hover:bg-gray-50 font-medium gap-2 text-gray-600 px-6">
                <CalendarPlus className="w-4 h-4" />
                Booking Sekarang
              </Button>
            </Link>
          </div>
        )}
      </section>

      {/* History */}
      {completedBookings.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-display font-bold text-xl text-gray-900">Riwayat Service</h2>
          <div className="space-y-4">
            {completedBookings.slice(0, 5).map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
