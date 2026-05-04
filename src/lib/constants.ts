import type { BookingStatus } from '@/types'

// ============================================
// STATUS CONFIGURATION
// ============================================

export interface StatusConfig {
  label: string
  color: string
  bgColor: string
  textColor: string
  borderColor: string
  dotColor: string
}

export const STATUS_CONFIG: Record<BookingStatus, StatusConfig> = {
  pending: {
    label: 'Menunggu Konfirmasi',
    color: 'hsl(var(--warning))',
    bgColor: 'bg-amber-500/10',
    textColor: 'text-amber-500',
    borderColor: 'border-amber-500/30',
    dotColor: 'bg-amber-500',
  },
  confirmed: {
    label: 'Dikonfirmasi',
    color: 'hsl(142, 71%, 45%)',
    bgColor: 'bg-blue-500/10',
    textColor: 'text-blue-500',
    borderColor: 'border-blue-500/30',
    dotColor: 'bg-blue-500',
  },
  in_progress: {
    label: 'Sedang Dikerjakan',
    color: 'hsl(var(--primary))',
    bgColor: 'bg-orange-500/10',
    textColor: 'text-orange-500',
    borderColor: 'border-orange-500/30',
    dotColor: 'bg-orange-500',
  },
  done: {
    label: 'Selesai',
    color: 'hsl(var(--success))',
    bgColor: 'bg-green-500/10',
    textColor: 'text-green-500',
    borderColor: 'border-green-500/30',
    dotColor: 'bg-green-500',
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'hsl(var(--danger))',
    bgColor: 'bg-red-500/10',
    textColor: 'text-red-500',
    borderColor: 'border-red-500/30',
    dotColor: 'bg-red-500',
  },
}

// Status flow order for stepper
export const STATUS_FLOW: BookingStatus[] = ['pending', 'confirmed', 'in_progress', 'done']

// Allowed transitions
export const STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['done'],
  done: [],
  cancelled: [],
}

// ============================================
// APP CONFIG
// ============================================

export const APP_NAME = 'Makmoer Djaja'
export const APP_TAGLINE = 'Bengkel Motor Terpercaya'

export const formatEmail = (phone: string) => `${phone}@bengkel.com`

// Time slots for booking
export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00',
]
