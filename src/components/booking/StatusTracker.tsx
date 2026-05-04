import { STATUS_FLOW, STATUS_CONFIG } from '@/lib/constants'
import type { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

interface StatusTrackerProps {
  currentStatus: BookingStatus
}

export default function StatusTracker({ currentStatus }: StatusTrackerProps) {
  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-red-500 font-medium text-sm">Booking Dibatalkan</span>
        </div>
      </div>
    )
  }

  const currentIndex = STATUS_FLOW.indexOf(currentStatus)

  return (
    <div className="w-full py-6">
      <div className="relative max-w-2xl mx-auto px-4">
        {/* Background Line */}
        <div 
          className="absolute top-3 sm:top-4 h-0.5 bg-border" 
          style={{ 
            left: `${100 / (STATUS_FLOW.length * 2)}%`, 
            right: `${100 / (STATUS_FLOW.length * 2)}%` 
          }} 
        />
        
        {/* Progress Line */}
        <div
          className="absolute top-3 sm:top-4 h-0.5 bg-primary transition-all duration-500"
          style={{
            left: `${100 / (STATUS_FLOW.length * 2)}%`,
            width: currentIndex > 0 
              ? `calc(${(currentIndex / (STATUS_FLOW.length - 1)) * 100}% - ${(currentIndex / (STATUS_FLOW.length - 1)) * (100 / STATUS_FLOW.length)}%)`
              : '0'
          }}
        />

        <div className="flex w-full">
          {STATUS_FLOW.map((status, index) => {
            const config = STATUS_CONFIG[status]
            const isPast = index < currentIndex
            const isCurrent = index === currentIndex
            const isFuture = index > currentIndex

            return (
              <div key={status} className="flex-1 flex flex-col items-center relative z-10">
                <div
                  className={cn(
                    'w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative z-20',
                    isPast && 'bg-primary border-primary',
                    isCurrent && 'border-primary bg-primary/20 status-pulse',
                    isFuture && 'border-border bg-card'
                  )}
                >
                  {isPast ? (
                    <Check className="w-3 h-3 sm:w-4 sm:h-4 text-primary-foreground" />
                  ) : isCurrent ? (
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary" />
                  ) : (
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-muted-foreground/30" />
                  )}
                </div>
                <span
                  className={cn(
                    'text-[10px] sm:text-xs mt-3 text-center px-1 leading-tight font-bold uppercase transition-colors duration-300',
                    isCurrent ? config.textColor : 'text-muted-foreground'
                  )}
                >
                  {config.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
