// ============================================
// TYPES
// ============================================

export type Role = 'customer' | 'mechanic' | 'admin'
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'done' | 'cancelled'

export interface User {
  id: string
  full_name: string
  phone: string
  instagram?: string
  role: Role
  created_at: string
}

export interface Service {
  id: string
  name: string
  description?: string
  estimated_duration_minutes: number
  sell_price: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string

  // Customer
  user_id?: string
  is_walk_in: boolean
  guest_name?: string
  guest_phone?: string

  // Service
  service_id: string
  service?: Service
  vehicle_type: string
  plate_number: string
  complaint: string
  notes?: string

  // Schedule
  booking_date: string
  booking_time: string

  // Assignment
  mechanic_id?: string
  mechanic?: User
  assigned_at?: string

  // Status
  status: BookingStatus
  mechanic_notes?: string

  // Meta
  created_by?: string
  created_at: string
  updated_at: string

  // Joined
  customer?: User
}

export interface CreateMechanicPayload {
  full_name: string
  phone: string
  password?: string
}

export interface CreateServicePayload {
  name: string
  description?: string
  estimated_duration_minutes: number
  sell_price: number
}

export interface UpdateServicePayload {
  name?: string
  description?: string
  estimated_duration_minutes?: number
  sell_price?: number
  is_active?: boolean
}

export interface CreateBookingPayload {
  user_id?: string
  is_walk_in: boolean
  guest_name?: string
  guest_phone?: string
  service_id: string
  vehicle_type: string
  plate_number: string
  complaint: string
  notes?: string
  booking_date: string
  booking_time: string
  status?: BookingStatus
  created_by?: string
  mechanic_id?: string
}

export interface UpdateBookingPayload {
  user_id?: string
  is_walk_in?: boolean
  guest_name?: string
  guest_phone?: string
  service_id?: string
  vehicle_type?: string
  plate_number?: string
  complaint?: string
  notes?: string
  booking_date?: string
  booking_time?: string
  status?: BookingStatus
  mechanic_id?: string
  mechanic_notes?: string
  assigned_at?: string
}

export interface BookingFilters {
  status?: BookingStatus | 'all'
  date?: string
  mechanicId?: string
  userId?: string
  search?: string
  page?: number
  pageSize?: number
}
