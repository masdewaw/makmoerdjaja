import { useMemo } from 'react'
import { useTodayBookings } from '@/hooks/useBookings'
import { useAllMechanics } from '@/hooks/useMechanics'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import { Card, CardContent } from '@/components/ui/card'
import StatusBadge from '@/components/booking/StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { CalendarDays, Clock, AlertCircle, CheckCircle2, Wrench, Users, Bike, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Booking } from '@/types'

export default function AdminDashboard() {
  const { data: bookings = [], isLoading: loading } = useTodayBookings()
  const { data: mechanics = [] } = useAllMechanics()
  const navigate = useNavigate()

  useRealtimeBooking()

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'pending').length
    const inProgress = bookings.filter((b) => b.status === 'in_progress').length
    const confirmed = bookings.filter((b) => b.status === 'confirmed').length
    const done = bookings.filter((b) => b.status === 'done').length
    return { total: bookings.length, pending, confirmed, inProgress, done }
  }, [bookings])

  // Group bookings by mechanic for kanban
  const kanbanData = useMemo(() => {
    const unassigned = bookings.filter(
      (b) => !b.mechanic_id && b.status !== 'cancelled' && b.status !== 'done'
    )
    const byMechanic = mechanics.map((mech) => ({
      mechanic: mech,
      bookings: bookings.filter(
        (b) => b.mechanic_id === mech.id && b.status !== 'cancelled' && b.status !== 'done'
      ),
    }))
    return { unassigned, byMechanic }
  }, [bookings, mechanics])

  const statCards = [
    { label: 'Total Hari Ini', value: stats.total, icon: CalendarDays, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Menunggu', value: stats.pending, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50', alert: stats.pending > 0 },
    { label: 'Dikerjakan', value: stats.inProgress, icon: Wrench, color: 'text-primary', bg: 'bg-gray-900' },
    { label: 'Selesai', value: stats.done, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ]

  return (
    <div className="space-y-10 pb-12">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-4xl text-gray-900 tracking-tight">Dashboard Admin</h1>
          <p className="text-gray-500 font-medium mt-2 flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            {format(new Date(), "EEEE, dd MMMM yyyy", { locale: idLocale })}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3">
        {statCards.map((stat) => (
          <Card key={stat.label} className="bg-white border-none rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group min-w-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg} group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                {stat.alert && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-display font-black text-gray-900 tracking-tight leading-none">{loading ? '—' : stat.value}</p>
                <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-wider truncate">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-w-0">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
            <Users className="w-5 h-5 text-gray-600" />
          </div>
          <h2 className="font-display font-bold text-xl text-gray-900">
            Papan Antrian Mekanik
          </h2>
        </div>

        {loading ? (
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 w-[280px] flex-shrink-0 rounded-2xl bg-gray-50" />
            ))}
          </div>
        ) : (
          <ScrollArea className="w-full">
            <div className="flex gap-6 pb-10">
              {/* Unassigned column */}
              <KanbanColumn
                title="Belum Ditugaskan"
                bookings={kanbanData.unassigned}
                highlight
                onCardClick={(id) => navigate(`/admin/bookings/${id}`)}
              />
              {/* Mechanic columns */}
              {kanbanData.byMechanic.map(({ mechanic, bookings: mechBookings }) => (
                <KanbanColumn
                  key={mechanic.id}
                  title={mechanic.full_name}
                  bookings={mechBookings}
                  onCardClick={(id) => navigate(`/admin/bookings/${id}`)}
                />
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="h-2" />
          </ScrollArea>
        )}
      </div>
    </div>
  )
}

function KanbanColumn({
  title,
  bookings,
  highlight,
  onCardClick,
}: {
  title: string
  bookings: Booking[]
  highlight?: boolean
  onCardClick: (id: string) => void
}) {
  return (
    <div className={`w-[280px] flex-shrink-0 rounded-[2rem] border ${highlight ? 'border-primary/30 bg-primary/5' : 'border-gray-100 bg-gray-50/50'} p-5 flex flex-col max-h-[600px]`}>
      <div className="flex items-center justify-between mb-5">
        <h3 className={`font-display font-bold text-sm uppercase tracking-widest truncate ${highlight ? 'text-gray-900' : 'text-gray-400'}`}>{title}</h3>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${highlight ? 'bg-primary text-black' : 'bg-gray-200 text-gray-500'}`}>
          {bookings.length}
        </span>
      </div>
      <ScrollArea className="flex-1 -mx-2 px-2">
        <div className="space-y-3 pb-2">
          {bookings.length === 0 ? (
            <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl">
              <p className="text-sm font-medium text-gray-400">Kosong</p>
            </div>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                className="p-6 rounded-[1.5rem] bg-white border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 cursor-pointer transition-all duration-300 group relative overflow-hidden"
                onClick={() => onCardClick(booking.id)}
              >
                {/* Decorative bar */}
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
                
                <div className="space-y-4">
                  <div>
                    <p className="text-base font-black text-gray-900 group-hover:text-primary transition-colors leading-tight">
                      {booking.is_walk_in ? booking.guest_name : booking.customer?.full_name}
                    </p>
                    <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-widest">
                      {booking.service?.name}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100/50">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-bold text-gray-600">{booking.booking_time?.slice(0, 5)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100/50">
                      <Bike className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-bold text-gray-600 truncate max-w-[100px]">{booking.vehicle_type}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                    <StatusBadge status={booking.status} className="text-[10px] py-0.5 h-6" />
                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
