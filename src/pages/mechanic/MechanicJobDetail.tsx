import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useBooking, useUpdateBooking, useUpdateBookingStatus } from '@/hooks/useBookings'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'

import StatusBadge from '@/components/booking/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { Booking } from '@/types'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ArrowLeft, Loader2, Play, CheckCircle2, Bike, Calendar, Clock, FileText, Wrench, MessageSquare, User } from 'lucide-react'

export default function MechanicJobDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: booking, isLoading, isError } = useBooking(id || '')
  useRealtimeBooking(id)

  const { mutate: updateStatus, isPending: savingStatus } = useUpdateBookingStatus()
  const { mutate: updateBooking, isPending: savingNotes } = useUpdateBooking()
  
  const [mechNotes, setMechNotes] = useState('')

  useEffect(() => {
    if (booking) {
      setMechNotes(booking.mechanic_notes || '')
    }
  }, [booking])

  const saving = savingStatus || savingNotes

  const handleStart = () => {
    if (!booking) return
    updateStatus({ id: booking.id, status: 'in_progress' }, {
      onSuccess: () => toast.success('Pekerjaan dimulai!'),
      onError: () => toast.error('Gagal update status')
    })
  }

  const handleDone = () => {
    if (!booking) return
    // Also save notes when marking as done
    if (mechNotes !== (booking.mechanic_notes || '')) {
      updateBooking({ id: booking.id, payload: { mechanic_notes: mechNotes, status: 'done' } as Partial<Booking> }, {
        onSuccess: () => {
          toast.success('Pekerjaan selesai!')
          navigate('/mechanic')
        },
        onError: () => toast.error('Gagal update status')
      })
    } else {
      updateStatus({ id: booking.id, status: 'done', mechanicNotes: mechNotes }, {
        onSuccess: () => {
          toast.success('Pekerjaan selesai!')
          navigate('/mechanic')
        },
        onError: () => toast.error('Gagal update status')
      })
    }
  }

  const handleSaveNotes = () => {
    if (!booking) return
    updateBooking({ id: booking.id, payload: { mechanic_notes: mechNotes } as Partial<Booking> }, {
      onSuccess: () => toast.success('Catatan disimpan'),
      onError: () => toast.error('Gagal menyimpan catatan')
    })
  }

  if (isLoading) return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex gap-4"><Skeleton className="h-10 w-10 rounded-full"/><Skeleton className="h-10 w-48 rounded-xl"/></div>
      <Skeleton className="h-64 rounded-3xl"/>
      <Skeleton className="h-48 rounded-3xl"/>
    </div>
  )
  
  if (isError || !booking) return (
    <div className="text-center py-16">
       <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">
          <FileText className="w-8 h-8 text-gray-400" />
       </div>
       <p className="font-display font-bold text-gray-900 text-lg">Job tidak ditemukan</p>
       <Button variant="outline" className="mt-4 rounded-xl" onClick={() => navigate(-1)}>Kembali</Button>
    </div>
  )

  const customerName = booking.is_walk_in ? booking.guest_name : booking.customer?.full_name

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="w-12 h-12 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </Button>
          <h1 className="font-display font-bold text-2xl text-gray-900 tracking-tight">Detail Job</h1>
        </div>
        <StatusBadge status={booking.status} pulse={booking.status === 'in_progress'} />
      </div>

      {/* Primary Actions */}
      {booking.status === 'confirmed' && (
        <Button className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 gap-2 transition-all hover:-translate-y-0.5" onClick={handleStart} disabled={saving}>
          {saving?<Loader2 className="w-5 h-5 animate-spin"/>:<Play className="w-5 h-5"/>}Mulai Kerjakan
        </Button>
      )}
      {booking.status === 'in_progress' && (
        <Button className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700 gap-2 transition-all hover:-translate-y-0.5" onClick={handleDone} disabled={saving}>
          {saving?<Loader2 className="w-5 h-5 animate-spin"/>:<CheckCircle2 className="w-5 h-5"/>}Tandai Selesai
        </Button>
      )}

      {/* Customer & Service Info */}
      <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden">
        <CardContent className="p-6 space-y-6">
           <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                 <Wrench className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Layanan</p>
                 <p className="font-display font-bold text-gray-900 text-xl">{booking.service?.name}</p>
                 <div className="flex items-center gap-2 mt-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <p className="font-medium text-gray-600">{customerName}</p>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
                 <div className="flex items-center gap-2 mb-1 text-gray-500">
                    <Bike className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase">Kendaraan</span>
                 </div>
                 <p className="font-bold text-gray-900 text-sm">{booking.vehicle_type}</p>
                 <div className="mt-2 inline-block px-2 py-1 bg-white border border-gray-200 rounded text-xs font-bold font-mono text-gray-800">
                    {booking.plate_number}
                 </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 flex flex-col justify-center space-y-3">
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-gray-900 text-sm">{format(parseISO(booking.booking_date),'dd MMM',{locale:idLocale})}</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-gray-900 text-sm">{booking.booking_time?.slice(0,5)}</span>
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>

      {/* Complaint */}
      <Card className="bg-white border-gray-100 rounded-3xl shadow-sm overflow-hidden">
        <CardContent className="p-6">
           <div className="flex items-center gap-2 mb-3">
             <FileText className="w-5 h-5 text-primary" />
             <h2 className="font-display font-bold text-gray-900 text-lg">Keluhan Pelanggan</h2>
           </div>
           <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-100">
             <p className="text-gray-800 text-sm leading-relaxed">{booking.complaint}</p>
           </div>
           {booking.notes && (
              <div className="mt-4 pl-3 border-l-2 border-gray-200">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Catatan Tambahan</p>
                <p className="text-sm italic text-gray-600">{booking.notes}</p>
              </div>
           )}
        </CardContent>
      </Card>

      {/* Mechanic Notes */}
      <Card className="bg-white border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden">
        <CardContent className="p-8">
           <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
               <MessageSquare className="w-5 h-5 text-gray-400" />
             </div>
             <h2 className="font-display font-bold text-gray-900 text-xl tracking-tight">Catatan Mekanik</h2>
           </div>
           <div className="space-y-6">
             <Textarea 
                value={mechNotes} 
                onChange={e => setMechNotes(e.target.value)} 
                placeholder="Tulis diagnosa, part yang diganti, atau catatan internal lainnya..." 
                className="bg-gray-50 border-gray-200 rounded-3xl min-h-[160px] p-5 resize-none focus-visible:ring-primary/20 text-base font-medium" 
             />
             <Button 
                className="w-full h-14 rounded-2xl font-bold bg-black text-white hover:bg-gray-900 shadow-xl shadow-black/10 transition-all disabled:opacity-50" 
                onClick={handleSaveNotes} 
                disabled={saving || booking.status === 'done'}
             >
                {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                Simpan Catatan
             </Button>
           </div>
        </CardContent>
      </Card>
    </div>
  )
}
