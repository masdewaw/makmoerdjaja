import { useParams, useNavigate } from 'react-router-dom'
import { useBooking } from '@/hooks/useBookings'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import StatusTracker from '@/components/booking/StatusTracker'
import StatusBadge from '@/components/booking/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ArrowLeft, Bike, Calendar, Clock, Wrench, User, FileText, MessageSquare, Receipt as ReceiptIcon, Download } from 'lucide-react'
import { useInvoiceByBooking } from '@/hooks/useInvoices'
import Receipt from '@/components/admin/pos/Receipt'
import { toPng } from 'html-to-image'
import { useRef } from 'react'
import { toast } from 'sonner'

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: booking, isLoading: loading } = useBooking(id || '')
  const { data: invoice } = useInvoiceByBooking(id || '')
  const receiptRef = useRef<HTMLDivElement>(null)
  
  useRealtimeBooking(id)

  const handleDownloadReceipt = async () => {
    if (!receiptRef.current) return
    try {
      const dataUrl = await toPng(receiptRef.current)
      const link = document.createElement('a')
      link.download = `Struk-${invoice?.invoice_number}.png`
      link.href = dataUrl
      link.click()
      toast.success('Struk berhasil diunduh!')
    } catch (err) {
      console.error(err)
      toast.error('Gagal mengunduh struk')
    }
  }

  if (loading) {
    return (
      <div className="container max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="container max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FileText className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="font-display font-bold text-xl text-gray-900 mb-2">Booking Tidak Ditemukan</h2>
        <p className="text-gray-500 mb-6">Jadwal service yang Anda cari mungkin sudah dihapus atau tidak tersedia.</p>
        <Button variant="outline" onClick={() => navigate(-1)} className="rounded-xl font-semibold h-12 px-8">
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="w-12 h-12 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </Button>
          <h1 className="font-display font-semibold text-xl text-gray-900 tracking-tight">Detail Booking</h1>
        </div>
        <StatusBadge status={booking.status} pulse />
      </div>

      {/* Status Tracker */}
      <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <h3 className="font-display font-semibold text-gray-900 mb-6">Status Pengerjaan</h3>
          <StatusTracker currentStatus={booking.status} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Service Info */}
        <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden card-enter">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 text-base">Layanan</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-900 text-base">{booking.service?.name}</p>
                {booking.service?.description && (
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                    {booking.service.description}
                  </p>
                )}
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg text-sm text-gray-600 font-medium border border-gray-100">
                <Clock className="w-4 h-4 text-gray-400" />
                Estimasi: {booking.service?.estimated_duration_minutes} menit
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle & Schedule */}
        <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden card-enter" style={{ animationDelay: '100ms' }}>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 text-base">Jadwal & Kendaraan</h3>
            </div>

            <div className="grid grid-cols-2 gap-y-5 gap-x-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Tanggal</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {format(parseISO(booking.booking_date), 'dd MMM yyyy', { locale: idLocale })}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Waktu</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{booking.booking_time?.slice(0, 5)}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-gray-500">
                  <Bike className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Motor</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{booking.vehicle_type}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Plat Nomor</p>
                <div className="inline-block px-2 py-1 bg-gray-100 border border-gray-200 rounded text-sm font-bold font-mono text-gray-800">
                  {booking.plate_number}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Complaint */}
      <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden card-enter" style={{ animationDelay: '200ms' }}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-gray-900 text-base">Keluhan & Catatan</h3>
          </div>
          
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
            <p className="text-gray-700 text-sm leading-relaxed">{booking.complaint}</p>
          </div>
          
          {booking.notes && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Catatan Tambahan</p>
              <p className="text-gray-600 text-sm italic border-l-2 border-primary/30 pl-3">"{booking.notes}"</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mechanic & Mechanic Notes */}
      {(booking.mechanic || booking.mechanic_notes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {booking.mechanic && (
            <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden card-enter" style={{ animationDelay: '300ms' }}>
              <CardContent className="p-6 flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/10">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Mekanik Bertugas</p>
                    <p className="font-semibold text-gray-900 text-lg">{booking.mechanic.full_name}</p>
                  </div>
              </CardContent>
            </Card>
          )}

          {booking.mechanic_notes && (
            <Card className="bg-primary/5 border-primary/20 rounded-3xl shadow-sm overflow-hidden card-enter" style={{ animationDelay: '400ms' }}>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  <h3 className="font-display font-semibold text-primary text-sm uppercase tracking-wider">Catatan Mekanik</h3>
                </div>
                <p className="text-sm font-medium text-gray-800 leading-relaxed">{booking.mechanic_notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Digital Receipt */}
      {invoice && (
        <div className="space-y-6 pt-4 card-enter" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <ReceiptIcon className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 text-base">Struk Digital</h3>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleDownloadReceipt}
              className="rounded-xl font-bold gap-2 text-xs h-9"
            >
              <Download className="w-3.5 h-3.5" /> Simpan Struk
            </Button>
          </div>

          <div className="flex justify-center bg-gray-50 rounded-[2.5rem] p-8 border border-gray-100 overflow-hidden">
            <div className="scale-90 sm:scale-100 origin-top">
              <Receipt ref={receiptRef} invoice={invoice} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
