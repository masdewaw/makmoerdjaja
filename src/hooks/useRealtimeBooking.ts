import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';

// Subscribe realtime Supabase → invalidate React Query cache otomatis
// Gunakan di: user booking detail, mechanic dashboard, admin kanban
export const useRealtimeBooking = (bookingId?: string) => {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`realtime-bookings-${bookingId ?? 'global'}`)
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to INSERT, UPDATE, and DELETE
          schema: 'public',
          table: 'bookings',
          ...(bookingId ? { filter: `id=eq.${bookingId}` } : {}),
        },
        (payload) => {
          console.log('Realtime change received:', payload);
          
          // Invalidate booking-related queries
          if (bookingId) {
            qc.invalidateQueries({ queryKey: queryKeys.bookings.detail(bookingId) });
          }
          
          // Always invalidate lists/today for admin/mechanic views
          qc.invalidateQueries({ queryKey: queryKeys.bookings.all });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingId, qc]);
};
