import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useActiveServices } from '@/hooks/useServices'
import { useCreateBooking } from '@/hooks/useBookings'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { CalendarIcon, Loader2, ArrowLeft, Clock, Wrench, Bike, FileText, StickyNote } from 'lucide-react'
import { TIME_SLOTS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

export default function NewBooking() {
  const { userProfile } = useAuth()
  const { data: services = [], isLoading: servicesLoading } = useActiveServices()
  const { mutateAsync: createBooking } = useCreateBooking()
  const navigate = useNavigate()

  const [serviceId, setServiceId] = useState('')
  const [vehicleType, setVehicleType] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [complaint, setComplaint] = useState('')
  const [notes, setNotes] = useState('')
  const [bookingDate, setBookingDate] = useState<Date | undefined>()
  const [bookingTime, setBookingTime] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [slotAvailability, setSlotAvailability] = useState<Record<string, number>>({})
  const [mechanicCount, setMechanicCount] = useState(0)

  useEffect(() => {
    const fetchAvailability = async () => {
      if (!bookingDate) return

      try {
        let currentMechanicCount = mechanicCount
        if (currentMechanicCount === 0) {
          const { data: count, error: countError } = await supabase.rpc('get_mechanic_count')
          if (!countError) {
            currentMechanicCount = count || 0
            setMechanicCount(currentMechanicCount)
          }
        }

        const formattedDate = format(bookingDate, 'yyyy-MM-dd')
        const { data, error } = await supabase.rpc('get_booked_counts', { p_date: formattedDate })

        if (!error && data) {
          const availabilityMap: Record<string, number> = {}
          data.forEach((row: { time_slot: string; booked_count: number }) => {
            availabilityMap[row.time_slot] = row.booked_count
          })
          setSlotAvailability(availabilityMap)
        }
      } catch (error) {
        console.error('Error fetching availability:', error)
      }
    }

    fetchAvailability()
  }, [bookingDate, mechanicCount])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!serviceId || !vehicleType || !plateNumber || !complaint || !bookingDate || !bookingTime) {
      toast.error('Mohon lengkapi semua field yang wajib diisi')
      return
    }

    setSubmitting(true)
    try {
      await createBooking({
        user_id: userProfile!.id,
        is_walk_in: false,
        service_id: serviceId,
        vehicle_type: vehicleType,
        plate_number: plateNumber.toUpperCase(),
        complaint,
        notes: notes || undefined,
        booking_date: format(bookingDate, 'yyyy-MM-dd'),
        booking_time: bookingTime,
        status: 'pending',
      })
      toast.success('Booking berhasil dibuat!')
      navigate('/dashboard')
    } catch {
      toast.error('Gagal membuat booking')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8 space-y-8 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center gap-5 mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="shrink-0 w-14 h-14 rounded-full bg-white border border-gray-100 shadow-sm hover:bg-gray-50 transition-all"
        >
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </Button>
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-gray-900 tracking-tight">Booking Service</h1>
          <p className="text-gray-500 text-base font-medium mt-1">
            Pesan jadwal perbaikan motor Anda.
          </p>
        </div>
      </div>

      <Card className="bg-white border-gray-100 rounded-[2.5rem] shadow-xl shadow-black/[0.03] overflow-hidden">
        <CardContent className="p-8 sm:p-12">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section: Layanan */}
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-base text-gray-900 border-b border-gray-100 pb-2">Informasi Layanan</h3>
              
              {/* Service */}
              <div className="space-y-2.5">
                <Label className="text-gray-700 font-medium">Jenis Layanan *</Label>
                <Select value={serviceId} onValueChange={setServiceId}>
                  <SelectTrigger className="h-14 rounded-xl border-gray-200 bg-gray-50 focus:ring-primary/20 text-base px-4">
                    <div className="flex items-center gap-3">
                      <Wrench className="w-5 h-5 text-gray-400" />
                      <SelectValue placeholder={servicesLoading ? 'Memuat...' : 'Pilih layanan service'} />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="py-3 cursor-pointer">
                        <div className="flex items-center justify-between w-full gap-8">
                          <span className="font-medium">{s.name}</span>
                          <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded-md text-gray-600 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {s.estimated_duration_minutes} mnt
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <Label className="text-gray-700 font-medium">Tanggal *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal h-14 rounded-xl border-gray-200 bg-gray-50 hover:bg-gray-100 px-4 text-base',
                          !bookingDate && 'text-gray-400'
                        )}
                      >
                        <CalendarIcon className="mr-3 h-5 w-5 text-gray-400" />
                        {bookingDate
                          ? <span className="text-gray-900 font-medium">{format(bookingDate, 'dd MMM yyyy', { locale: idLocale })}</span>
                          : 'Pilih tanggal'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 rounded-2xl border-gray-100 shadow-xl" align="start">
                      <Calendar
                        mode="single"
                        selected={bookingDate}
                        onSelect={setBookingDate}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        initialFocus
                        className="p-3"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="space-y-2.5">
                  <Label className="text-gray-700 font-medium">Jam *</Label>
                  <Select value={bookingTime} onValueChange={setBookingTime}>
                    <SelectTrigger className="h-14 rounded-xl border-gray-200 bg-gray-50 focus:ring-primary/20 text-base px-4">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <SelectValue placeholder="Pilih jam" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-gray-100 shadow-xl max-h-64 min-w-[200px]">
                      {TIME_SLOTS.map((slot) => {
                        const isFull = mechanicCount > 0 && (slotAvailability[slot] || 0) >= mechanicCount;
                        return (
                          <SelectItem key={slot} value={slot} disabled={isFull} className="py-3 font-medium cursor-pointer">
                            <div className="flex justify-between items-center w-full min-w-[140px]">
                              <span>{slot}</span>
                              {isFull ? (
                                <span className="text-[10px] text-red-600 font-semibold bg-red-50 px-2 py-0.5 rounded ml-4 border border-red-100">Penuh</span>
                              ) : (
                                <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded ml-4 border border-emerald-100">Tersedia</span>
                              )}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section: Kendaraan & Keluhan */}
            <div className="space-y-4 pt-4">
              <h3 className="font-display font-semibold text-base text-gray-900 border-b border-gray-100 pb-2">Kendaraan & Kendala</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Vehicle type */}
                <div className="space-y-2.5">
                  <Label htmlFor="vehicle" className="text-gray-700 font-medium">Tipe Motor *</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Bike className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="vehicle"
                      placeholder="Cth: Beat 2022"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="pl-11 h-14 rounded-xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-base"
                    />
                  </div>
                </div>

                {/* Plate number */}
                <div className="space-y-2.5">
                  <Label htmlFor="plate" className="text-gray-700 font-medium">Nomor Polisi *</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <div className="h-5 w-5 rounded bg-gray-200 text-[10px] font-bold flex items-center justify-center text-gray-500">ID</div>
                    </div>
                    <Input
                      id="plate"
                      placeholder="Cth: B 1234 XYZ"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className="pl-11 h-14 rounded-xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-base uppercase font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Complaint */}
              <div className="space-y-2.5">
                <Label htmlFor="complaint" className="text-gray-700 font-medium">Detail Keluhan *</Label>
                <div className="relative">
                   <div className="absolute top-4 left-3.5 pointer-events-none">
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                  <Textarea
                    id="complaint"
                    placeholder="Ceritakan detail kendala yang dialami motor Anda..."
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    className="pl-11 min-h-[120px] rounded-xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-base py-4 resize-y"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2.5">
                <Label htmlFor="notes" className="text-gray-700 font-medium">Catatan Tambahan <span className="font-normal text-gray-400">(Opsional)</span></Label>
                <div className="relative">
                   <div className="absolute top-4 left-3.5 pointer-events-none">
                      <StickyNote className="h-5 w-5 text-gray-400" />
                    </div>
                  <Textarea
                    id="notes"
                    placeholder="Ada pesan khusus untuk mekanik?"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="pl-11 min-h-[80px] rounded-xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-base py-4 resize-y"
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black mt-10 shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all bg-black text-white border-none" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin mr-3" />
                  MEMPROSES...
                </>
              ) : (
                'KONFIRMASI BOOKING'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
