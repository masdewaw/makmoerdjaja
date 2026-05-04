import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useBooking, useUpdateBooking, useUpdateBookingStatus, useAssignMechanic } from '@/hooks/useBookings'
import { useAllMechanics } from '@/hooks/useMechanics'
import { useRealtimeBooking } from '@/hooks/useRealtimeBooking'
import StatusBadge from '@/components/booking/StatusBadge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import type { BookingStatus } from '@/types'
import { STATUS_TRANSITIONS } from '@/lib/constants'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ArrowLeft, Loader2 } from 'lucide-react'

export default function AdminBookingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const { data: booking, isLoading, isError, error } = useBooking(id || '')
  const { data: mechanics = [] } = useAllMechanics()
  
  useRealtimeBooking(id)

  const { mutate: updateStatus, isPending: updatingStatus } = useUpdateBookingStatus()
  const { mutate: assignMechanic, isPending: assigning } = useAssignMechanic()
  const { mutate: updateBooking, isPending: savingNotes } = useUpdateBooking()

  const [selectedMechanic, setSelectedMechanic] = useState('')
  const [mechNotes, setMechNotes] = useState('')

  useEffect(() => {
    if (booking) {
      setSelectedMechanic(booking.mechanic_id || '')
      setMechNotes(booking.mechanic_notes || '')
    }
  }, [booking])

  const handleStatusChange = (newStatus: BookingStatus) => {
    if (!booking) return
    
    // Auto assign if in_progress and mechanic selected
    if (newStatus === 'in_progress' && !booking.mechanic_id && selectedMechanic) {
      assignMechanic({ bookingId: booking.id, mechanicId: selectedMechanic })
    }

    updateStatus({ id: booking.id, status: newStatus }, {
      onSuccess: () => toast.success('Status diperbarui'),
      onError: (err) => toast.error(`Gagal update status: ${err.message}`)
    })
  }

  const handleAssign = () => {
    if (!booking || !selectedMechanic) return
    assignMechanic({ bookingId: booking.id, mechanicId: selectedMechanic }, {
      onSuccess: () => toast.success('Mekanik ditugaskan'),
      onError: (err) => toast.error(`Gagal: ${err.message}`)
    })
  }

  const handleSaveNotes = () => {
    if (!booking) return
    updateBooking({ id: booking.id, payload: { mechanic_notes: mechNotes } }, {
      onSuccess: () => toast.success('Catatan disimpan'),
      onError: (err) => toast.error(`Gagal: ${err.message}`)
    })
  }

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>
  if (isError || !booking) return <div className="text-center py-12"><p className="text-muted-foreground">{error?.message || 'Tidak ditemukan'}</p></div>

  const allowedTransitions = STATUS_TRANSITIONS[booking.status] || []
  const customer = booking.is_walk_in
    ? { name: booking.guest_name, phone: booking.guest_phone, type: 'Walk-in' }
    : { name: booking.customer?.full_name, phone: booking.customer?.phone, type: 'Terdaftar' }

  const saving = updatingStatus || assigning || savingNotes

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="w-5 h-5" /></Button>
        <div className="flex-1"><h1 className="font-display font-bold text-xl">Detail Booking</h1></div>
        <StatusBadge status={booking.status} pulse />
      </div>

      {/* Customer */}
      <Card className="bg-card"><CardContent className="pt-6 grid grid-cols-2 gap-4">
        <div><p className="text-xs text-muted-foreground">Pelanggan ({customer.type})</p><p className="font-medium text-sm">{customer.name}</p></div>
        <div><p className="text-xs text-muted-foreground">HP</p><p className="text-sm">{customer.phone}</p></div>
      </CardContent></Card>

      {/* Service & Vehicle */}
      <Card className="bg-card"><CardContent className="pt-6 space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-xs text-muted-foreground">Layanan</p><p className="font-medium text-sm">{booking.service?.name}</p></div>
          <div><p className="text-xs text-muted-foreground">Tanggal & Waktu</p><p className="text-sm">{format(parseISO(booking.booking_date),'dd MMM yyyy',{locale:idLocale})} — {booking.booking_time?.slice(0,5)}</p></div>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-xs text-muted-foreground">Motor</p><p className="text-sm">{booking.vehicle_type}</p></div>
          <div><p className="text-xs text-muted-foreground">Plat</p><p className="text-sm font-mono">{booking.plate_number}</p></div>
        </div>
        <Separator />
        <div><p className="text-xs text-muted-foreground">Keluhan</p><p className="text-sm mt-1">{booking.complaint}</p></div>
      </CardContent></Card>

      {/* Mechanic Assignment */}
      <Card className="bg-card"><CardHeader className="pb-2"><h2 className="font-display font-semibold text-sm">Mekanik</h2></CardHeader>
        <CardContent className="space-y-3">
          <Select value={selectedMechanic} onValueChange={setSelectedMechanic}>
            <SelectTrigger className="bg-background"><SelectValue placeholder="Pilih mekanik" /></SelectTrigger>
            <SelectContent>{mechanics.map(m=><SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>)}</SelectContent>
          </Select>
          {selectedMechanic !== booking.mechanic_id && (
            <Button variant="outline" size="sm" onClick={handleAssign} disabled={saving}>Tugaskan</Button>
          )}
        </CardContent>
      </Card>

      {/* Mechanic Notes */}
      <Card className="bg-card"><CardHeader className="pb-2"><h2 className="font-display font-semibold text-sm">Catatan Mekanik</h2></CardHeader>
        <CardContent className="space-y-3">
          <Textarea value={mechNotes} onChange={e=>setMechNotes(e.target.value)} className="bg-background" />
          <Button variant="outline" size="sm" onClick={handleSaveNotes} disabled={saving}>Simpan Catatan</Button>
        </CardContent>
      </Card>

      {/* Status Actions */}
      {allowedTransitions.length > 0 && (
        <Card className="bg-card"><CardHeader className="pb-2"><h2 className="font-display font-semibold text-sm">Ubah Status</h2></CardHeader>
          <CardContent className="flex gap-2 flex-wrap">
            {allowedTransitions.map(s => (
              <Button key={s} variant={s==='cancelled'?'destructive':'default'} size="sm" disabled={saving} onClick={()=>handleStatusChange(s as BookingStatus)}>
                {saving?<Loader2 className="w-3 h-3 animate-spin mr-1"/>:null}
                {s==='confirmed'?'Konfirmasi':s==='in_progress'?'Mulai Kerjakan':s==='done'?'Selesai':'Batalkan'}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
