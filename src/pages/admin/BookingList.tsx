import { useState } from 'react'
import { useBookings } from '@/hooks/useBookings'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import StatusBadge from '@/components/booking/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { Plus, Search, CalendarDays, Clock, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

export default function BookingList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  const { data, isLoading: loading } = useBookings({
    status: statusFilter as BookingStatus | 'all',
    date: dateFilter || undefined,
    search: search || undefined,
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
    }
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setDateFilter('')
    setPage(1)
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-4xl text-gray-900 tracking-tight">Daftar Booking</h1>
          <p className="text-gray-500 font-medium mt-1">Kelola dan pantau semua jadwal service bengkel</p>
        </div>
        <Button 
          onClick={() => navigate('/admin/bookings/new')} 
          className="gap-2 h-14 px-8 rounded-[1.25rem] bg-primary text-primary-foreground font-black shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all border-none"
        >
          <Plus className="w-5 h-5" />
          Buat Booking
        </Button>
      </div>

      {/* Filters Card */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Cari nama atau plat nomor..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-12 h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium placeholder:text-gray-400"
            />
          </div>

          {/* Date Filter */}
          <div className="relative w-full lg:w-64 group">
            <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors z-10" />
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
              className="pl-12 h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium"
            />
          </div>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-full lg:w-56 h-14 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 font-bold px-6">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-gray-100 shadow-xl">
              <SelectItem value="all" className="font-semibold">Semua Status</SelectItem>
              <SelectItem value="pending" className="font-semibold">Menunggu</SelectItem>
              <SelectItem value="confirmed" className="font-semibold">Dikonfirmasi</SelectItem>
              <SelectItem value="in_progress" className="font-semibold">Dikerjakan</SelectItem>
              <SelectItem value="done" className="font-semibold">Selesai</SelectItem>
              <SelectItem value="cancelled" className="font-semibold">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>

          {(search || statusFilter !== 'all' || dateFilter) && (
            <Button 
              variant="ghost" 
              onClick={clearFilters}
              className="h-14 px-6 rounded-2xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all font-bold gap-2"
            >
              <X className="w-4 h-4" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 rounded-[2rem]" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-gray-200">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-gray-300" />
              </div>
              <p className="text-gray-400 font-bold text-xl tracking-tight">Tidak ada booking ditemukan</p>
              <p className="text-gray-300 text-sm mt-1">Coba sesuaikan filter atau pencarian Anda</p>
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="group bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/20 cursor-pointer transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6"
                    onClick={() => navigate(`/admin/bookings/${booking.id}`)}
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-300 transform group-hover:scale-105">
                        <span className="font-display font-black text-2xl text-gray-300 group-hover:text-primary transition-colors">
                          {(booking.customer?.full_name || booking.guest_name || '?').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-black text-gray-900 text-lg group-hover:text-primary transition-colors leading-tight">
                          {booking.is_walk_in ? booking.guest_name : booking.customer?.full_name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-gray-400 uppercase tracking-widest">
                          <span className="text-primary/70">{booking.service?.name}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-200" />
                          <span>{booking.vehicle_type}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-200" />
                          <span className="font-mono bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100 text-[10px]">{booking.plate_number}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 pt-4 md:pt-0 border-gray-50">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-gray-400 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100/50">
                          <CalendarDays className="w-4 h-4" />
                          <span className="text-[11px] font-black uppercase tracking-wider">{format(parseISO(booking.booking_date), 'dd MMM yyyy', { locale: idLocale })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100/50">
                          <Clock className="w-4 h-4" />
                          <span className="text-[11px] font-black uppercase tracking-wider">{booking.booking_time?.slice(0, 5)}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="hidden xl:block text-right">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-black mb-1">Mekanik</p>
                          <p className="text-xs font-bold text-gray-800">{booking.mechanic?.full_name || 'Belum Ada'}</p>
                        </div>
                        <StatusBadge status={booking.status as BookingStatus} />
                        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all transform group-hover:translate-x-1">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalCount > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-gray-100 gap-4">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest text-center sm:text-left">
                    Menampilkan <span className="text-gray-900">{bookings.length}</span> dari <span className="text-gray-900">{totalCount}</span> Booking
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
                           // Show current, first, last, and neighbors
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
