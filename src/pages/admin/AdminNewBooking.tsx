import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useActiveServices } from '@/hooks/useServices'
import { useCreateBooking } from '@/hooks/useBookings'
import { useAllMechanics } from '@/hooks/useMechanics'
import { useAllCustomers } from '@/hooks/useCustomers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ArrowLeft, CalendarIcon, Loader2 } from 'lucide-react'
import { TIME_SLOTS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function AdminNewBooking() {
  const { userProfile } = useAuth()
  const { data: services = [] } = useActiveServices()
  const { mutateAsync: createBooking, isPending: submitting } = useCreateBooking()
  const { data: mechanics = [] } = useAllMechanics()
  const { data: customers = [] } = useAllCustomers()
  
  const navigate = useNavigate()
  const [isWalkIn, setIsWalkIn] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [vehicleType, setVehicleType] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [complaint, setComplaint] = useState('')
  const [notes, setNotes] = useState('')
  const [bookingDate, setBookingDate] = useState<Date | undefined>(new Date())
  const [bookingTime, setBookingTime] = useState('')
  const [mechanicId, setMechanicId] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!serviceId || !vehicleType || !plateNumber || !complaint || !bookingDate || !bookingTime) {
      toast.error('Mohon lengkapi semua field wajib')
      return
    }
    
    try {
      await createBooking({
        user_id: isWalkIn ? undefined : selectedCustomerId,
        is_walk_in: isWalkIn,
        guest_name: isWalkIn ? guestName : undefined,
        guest_phone: isWalkIn ? guestPhone : undefined,
        service_id: serviceId,
        vehicle_type: vehicleType,
        plate_number: plateNumber.toUpperCase(),
        complaint, notes: notes || undefined,
        booking_date: format(bookingDate, 'yyyy-MM-dd'),
        booking_time: bookingTime,
        mechanic_id: mechanicId || undefined,
        status: 'confirmed',
        created_by: userProfile?.id,
      })
      toast.success('Booking berhasil dibuat!')
      navigate('/admin/bookings')
    } catch (err: unknown) { 
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan'
      toast.error(`Gagal membuat booking: ${message}`) 
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="w-5 h-5" /></Button>
        <h1 className="font-display font-bold text-xl">Buat Booking Baru</h1>
      </div>
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold">Pelanggan</h2>
            <div className="flex items-center gap-2">
              <Label htmlFor="walkIn" className="text-sm text-muted-foreground">Walk-in</Label>
              <Switch id="walkIn" checked={isWalkIn} onCheckedChange={setIsWalkIn} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isWalkIn ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Nama *</Label><Input value={guestName} onChange={e=>setGuestName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))} className="bg-background" /></div>
                <div className="space-y-2"><Label>HP *</Label><Input value={guestPhone} onChange={e=>setGuestPhone(e.target.value.replace(/\D/g, ''))} className="bg-background" /></div>
              </div>
            ) : (
              <div className="space-y-2"><Label>Pelanggan *</Label>
                <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                  <SelectTrigger className="bg-background"><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>{customers.map(c=><SelectItem key={c.id} value={c.id}>{c.full_name} ({c.phone})</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2"><Label>Layanan *</Label>
              <Select value={serviceId} onValueChange={setServiceId}>
                <SelectTrigger className="bg-background"><SelectValue placeholder="Pilih" /></SelectTrigger>
                <SelectContent>{services.map(s=><SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Motor *</Label><Input value={vehicleType} onChange={e=>setVehicleType(e.target.value)} className="bg-background" /></div>
              <div className="space-y-2"><Label>Plat *</Label><Input value={plateNumber} onChange={e=>setPlateNumber(e.target.value)} className="bg-background uppercase" /></div>
            </div>
            <div className="space-y-2"><Label>Keluhan *</Label><Textarea value={complaint} onChange={e=>setComplaint(e.target.value)} className="bg-background" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Tanggal *</Label>
                <Popover><PopoverTrigger asChild>
                  <Button variant="outline" className={cn('w-full justify-start bg-background',!bookingDate&&'text-muted-foreground')}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{bookingDate?format(bookingDate,'dd MMM yyyy',{locale:idLocale}):'Pilih'}
                  </Button></PopoverTrigger>
                  <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={bookingDate} onSelect={setBookingDate} /></PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2"><Label>Waktu *</Label>
                <Select value={bookingTime} onValueChange={setBookingTime}>
                  <SelectTrigger className="bg-background"><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>{TIME_SLOTS.map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Mekanik</Label>
              <Select value={mechanicId} onValueChange={setMechanicId}>
                <SelectTrigger className="bg-background"><SelectValue placeholder="(opsional)" /></SelectTrigger>
                <SelectContent>{mechanics.map(m=><SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Catatan</Label><Textarea value={notes} onChange={e=>setNotes(e.target.value)} className="bg-background" /></div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting?<><Loader2 className="w-4 h-4 animate-spin mr-2"/>Memproses...</>:'Buat Booking'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
