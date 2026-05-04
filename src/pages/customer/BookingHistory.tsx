import { useState } from 'react'
import { useBookings } from '@/hooks/useBookings'
import { useAuth } from '@/hooks/useAuth'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import StatusBadge from '@/components/booking/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { CalendarDays, Clock, ChevronLeft, ChevronRight, Search, History, ChevronRight as ChevronRightIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

export default function BookingHistory() {
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const [dateFilter, setDateFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  const { data, isLoading: loading } = useBookings({
    userId: userProfile?.id,
    date: dateFilter || undefined,
    page,
    pageSize: PAGE_SIZE,
  })

  const bookings = data?.data || []
  const totalCount = data?.count || 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  useRealtimeBooking()

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-black text-4xl text-gray-900 tracking-tight flex items-center gap-3">
          <History className="w-10 h-10 text-primary" />
          Riwayat Service
        </h1>
        <p className="text-gray-500 font-medium">Pantau semua riwayat perbaikan kendaraan Anda</p>
      </div>

      {/* Date Filter Card */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 group w-full">
          <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors z-10" />
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
            className="pl-12 h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-bold"
          />
        </div>
        {dateFilter && (
          <Button 
            variant="ghost" 
            onClick={() => { setDateFilter(''); setPage(1); }}
            className="h-14 px-6 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold"
          >
            Hapus Filter
          </Button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-[2rem]" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-gray-200">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-gray-300" />
              </div>
              <p className="text-gray-400 font-bold text-xl tracking-tight">Belum ada riwayat service</p>
              <p className="text-gray-300 text-sm mt-1">
                {dateFilter ? 'Tidak ada data pada tanggal tersebut' : 'Mulai buat booking pertama Anda sekarang'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="group bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 cursor-pointer transition-all duration-500"
                    onClick={() => navigate(`/booking/${booking.id}`)}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:bg-primary group-hover:scale-110 transition-all duration-500">
                          <History className="w-7 h-7 text-primary group-hover:text-white transition-colors" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-black text-gray-900 text-xl group-hover:text-primary transition-colors">
                              {booking.service?.name}
                            </h3>
                            <StatusBadge status={booking.status as BookingStatus} />
                          </div>
                          <div className="flex items-center gap-3 text-xs font-bold text-gray-400 uppercase tracking-widest">
                            <span>{booking.vehicle_type}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-200" />
                            <span className="text-gray-900">{booking.plate_number}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 bg-gray-50/50 p-4 rounded-3xl md:bg-transparent md:p-0">
                        <div className="flex items-center gap-2 text-gray-500">
                          <CalendarDays className="w-4 h-4" />
                          <span className="text-sm font-bold">{format(parseISO(booking.booking_date), 'dd MMM yyyy', { locale: idLocale })}</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-200 hidden md:block" />
                        <div className="flex items-center gap-2 text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm font-bold">{booking.booking_time?.slice(0, 5)} WIB</span>
                        </div>
                        <div className="ml-auto">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all transform group-hover:translate-x-1">
                            <ChevronRightIcon className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalCount > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-gray-100 gap-6">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] text-center sm:text-left">
                    Menampilkan <span className="text-gray-900">{bookings.length}</span> dari <span className="text-gray-900">{totalCount}</span> Riwayat
                  </p>
                  
                  {totalPages > 1 && (
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="w-12 h-12 rounded-2xl border-gray-100 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </Button>
                      <div className="flex items-center gap-2">
                        {[...Array(totalPages)].map((_, i) => {
                           const pageNum = i + 1;
                           if (
                             pageNum === 1 || 
                             pageNum === totalPages || 
                             (pageNum >= page - 1 && pageNum <= page + 1)
                           ) {
                             return (
                               <Button
                                 key={pageNum}
                                 variant={page === pageNum ? 'default' : 'ghost'}
                                 onClick={() => handlePageChange(pageNum)}
                                 className={cn(
                                   "w-12 h-12 rounded-2xl font-black text-sm transition-all",
                                   page === pageNum ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-gray-400 hover:bg-gray-100"
                                 )}
                                >
                                 {pageNum}
                               </Button>
                             );
                           }
                           if (pageNum === page - 2 || pageNum === page + 2) {
                             return <span key={pageNum} className="text-gray-300 font-bold px-1">...</span>;
                           }
                           return null;
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages}
                        className="w-12 h-12 rounded-2xl border-gray-100 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
