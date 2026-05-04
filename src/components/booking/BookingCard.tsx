import { Card, CardContent } from '@/components/ui/card'
import StatusBadge from './StatusBadge'
import type { Booking } from '@/types'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { Calendar, Clock, Bike } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface BookingCardProps {
  booking: Booking
  basePath?: string
}

export default function BookingCard({ booking, basePath = '/booking' }: BookingCardProps) {
  const navigate = useNavigate()

  const isActive = ['pending', 'confirmed', 'in_progress'].includes(booking.status)

  return (
    <Card
      className="cursor-pointer hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 card-enter bg-white border-gray-100 rounded-2xl group overflow-hidden"
      onClick={() => navigate(`${basePath}/${booking.id}`)}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Service name */}
            <h3 className="font-semibold text-gray-900 text-base truncate group-hover:text-primary transition-colors">
              {booking.service?.name || 'Layanan'}
            </h3>

            {/* Vehicle info */}
            <div className="flex items-center gap-1.5 mt-1.5 text-gray-500">
              <Bike className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-medium truncate">
                {booking.vehicle_type} • {booking.plate_number}
              </span>
            </div>

            {/* Date & time */}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-gray-400">
                <Calendar className="w-4 h-4" />
                <span className="text-xs font-medium">
                  {format(parseISO(booking.booking_date), 'dd MMM yyyy', { locale: id })}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-medium">{booking.booking_time.slice(0, 5)}</span>
              </div>
            </div>
          </div>

          {/* Status badge */}
          <StatusBadge status={booking.status} pulse={isActive} />
        </div>

        {/* Mechanic info */}
        {booking.mechanic && (
          <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary">
                  {booking.mechanic.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                Ditangani oleh <span className="text-gray-900 font-semibold">{booking.mechanic.full_name}</span>
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
