import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import type { Booking, CreateBookingPayload, UpdateBookingPayload, BookingFilters } from '@/types';

export const bookingService = {
  getAll: async (filters: BookingFilters = {}): Promise<{ data: Booking[], count: number }> => {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_user_id_fkey(*),
        mechanic:users!bookings_mechanic_id_fkey(*),
        service:services(*)
      `, { count: 'exact' })
      .order('booking_date', { ascending: false })
      .order('booking_time', { ascending: false });

    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    if (filters.date) {
      query = query.eq('booking_date', filters.date);
    }
    if (filters.mechanicId) {
      query = query.eq('mechanic_id', filters.mechanicId);
    }
    if (filters.userId) {
      query = query.eq('user_id', filters.userId);
    }

    if (filters.search) {
      query = query.or(`guest_name.ilike.%${filters.search}%,plate_number.ilike.%${filters.search}%`);
    }

    if (filters.page !== undefined && filters.pageSize !== undefined) {
      const from = (filters.page - 1) * filters.pageSize;
      const to = from + filters.pageSize - 1;
      query = query.range(from, to);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return { data: data || [], count: count || 0 };
  },

  getToday: async (): Promise<Booking[]> => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_user_id_fkey(*),
        mechanic:users!bookings_mechanic_id_fkey(*),
        service:services(*)
      `)
      .eq('booking_date', today)
      .order('booking_time', { ascending: true });
    if (error) throw error;
    return data;
  },

  getById: async (id: string): Promise<Booking> => {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_user_id_fkey(*),
        mechanic:users!bookings_mechanic_id_fkey(*),
        service:services(*)
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  getByMechanic: async (mechanicId: string): Promise<Booking[]> => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, service:services(*), customer:users!bookings_user_id_fkey(*)`)
      .eq('mechanic_id', mechanicId)
      .gte('booking_date', today)
      .order('booking_date', { ascending: true })
      .order('booking_time', { ascending: true });
    if (error) throw error;
    return data;
  },

  getByCustomer: async (userId: string): Promise<Booking[]> => {
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, service:services(*), mechanic:users!bookings_mechanic_id_fkey(*)`)
      .eq('user_id', userId)
      .order('booking_date', { ascending: false })
      .order('booking_time', { ascending: false });
    if (error) throw error;
    return data;
  },

  create: async (payload: CreateBookingPayload): Promise<void> => {
    const { error } = await supabase.from('bookings').insert(payload);
    if (error) throw error;
  },

  update: async (id: string, payload: UpdateBookingPayload): Promise<void> => {
    const { error } = await supabase
      .from('bookings')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  updateStatus: async (id: string, status: string, mechanicNotes?: string): Promise<void> => {
    const { error } = await supabase
      .from('bookings')
      .update({ status, mechanic_notes: mechanicNotes, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  assignMechanic: async (bookingId: string, mechanicId: string): Promise<void> => {
    const { error } = await supabase
      .from('bookings')
      .update({ mechanic_id: mechanicId, assigned_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', bookingId);
    if (error) throw error;
  },
};
