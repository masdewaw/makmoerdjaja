import { useAuth } from '@/hooks/useAuth'
import { useMechanicBookings } from '@/hooks/useBookings'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import StatusBadge from '@/components/booking/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { Clock, Bike, User, Inbox, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Booking } from '@/types'

export default function MechanicDashboard() {
  const { userProfile } = useAuth()
  const { data: bookings = [], isLoading: loading } = useMechanicBookings(userProfile?.id || '')
  const navigate = useNavigate()

  useRealtimeBooking()

  const today = format(new Date(), 'yyyy-MM-dd')
  const todayJobs = bookings.filter(b => b.booking_date === today && b.status !== 'cancelled' && b.status !== 'done')
  const activeJobs = bookings.filter(b => ['confirmed', 'in_progress'].includes(b.status))
  const doneJobs = bookings.filter(b => b.status === 'done')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-gray-900 tracking-tight">Pekerjaan Saya</h1>
        <p className="text-gray-500 font-medium mt-1">
          {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: idLocale })}
        </p>
      </div>

      <Tabs defaultValue="today" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100/50 p-1 rounded-2xl h-auto">
          <TabsTrigger value="today" className="rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Hari Ini <span className="ml-1.5 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{todayJobs.length}</span>
          </TabsTrigger>
          <TabsTrigger value="active" className="rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Aktif <span className="ml-1.5 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{activeJobs.length}</span>
          </TabsTrigger>
          <TabsTrigger value="done" className="rounded-xl py-2.5 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Selesai
          </TabsTrigger>
        </TabsList>
        <TabsContent value="today" className="space-y-4 mt-6">
          {loading ? [1,2].map(i=><Skeleton key={i} className="h-32 rounded-3xl"/>) : todayJobs.length ? todayJobs.map(b=><JobCard key={b.id} booking={b} onNavigate={navigate}/>) : <EmptyState/>}
        </TabsContent>
        <TabsContent value="active" className="space-y-4 mt-6">
          {loading ? [1,2].map(i=><Skeleton key={i} className="h-32 rounded-3xl"/>) : activeJobs.length ? activeJobs.map(b=><JobCard key={b.id} booking={b} onNavigate={navigate}/>) : <EmptyState/>}
        </TabsContent>
        <TabsContent value="done" className="space-y-4 mt-6">
          {loading ? [1,2].map(i=><Skeleton key={i} className="h-32 rounded-3xl"/>) : doneJobs.length ? doneJobs.slice(0,10).map(b=><JobCard key={b.id} booking={b} onNavigate={navigate}/>) : <EmptyState/>}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function JobCard({ booking, onNavigate }: { booking: Booking, onNavigate: (id: string) => void }) {
  return (
    <Card 
      className="bg-white border-gray-100 rounded-3xl shadow-sm cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-300 group" 
      onClick={() => onNavigate(`/mechanic/booking/${booking.id}`)}
    >
      <CardContent className="p-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                  <Wrench className="w-5 h-5 text-gray-500 group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <p className="font-display font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{booking.service?.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-gray-500">
                    <User className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{booking.is_walk_in ? booking.guest_name : booking.customer?.full_name}</span>
                  </div>
                </div>
             </div>
          </div>
          
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
             <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-50 rounded-md">
                 <Bike className="w-3.5 h-3.5 text-gray-400" />
                 <span className="text-xs font-semibold text-gray-700">{booking.vehicle_type}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-50 rounded-md">
                 <Clock className="w-3.5 h-3.5 text-gray-400" />
                 <span className="text-xs font-semibold text-gray-700">{booking.booking_time?.slice(0,5)}</span>
              </div>
             </div>
             <StatusBadge status={booking.status} pulse={booking.status === 'in_progress'} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm mt-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4 border border-gray-100">
        <Inbox className="w-8 h-8 text-gray-400" />
      </div>
      <p className="font-display font-bold text-gray-900">Belum ada pekerjaan</p>
      <p className="text-sm text-gray-500 mt-1">Daftar pekerjaan akan muncul di sini</p>
    </div>
  )
}
