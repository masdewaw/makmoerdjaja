import { Badge } from '@/components/ui/badge'
import { STATUS_CONFIG } from '@/lib/constants'
import type { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: BookingStatus
  className?: string
  pulse?: boolean
}

export default function StatusBadge({ status, className, pulse }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 font-medium border',
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          config.dotColor,
          pulse && 'status-pulse'
        )}
      />
      {config.label}
    </Badge>
  )
}
