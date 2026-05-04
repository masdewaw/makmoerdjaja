import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/booking.service';
import { queryKeys } from '@/lib/query-keys';
import type { BookingFilters, CreateBookingPayload, UpdateBookingPayload } from '@/types';

export const useBookings = (filters: BookingFilters = {}) =>
  useQuery({
    queryKey: queryKeys.bookings.list(filters),
    queryFn: () => bookingService.getAll(filters),
  });

export const useTodayBookings = () =>
  useQuery({
    queryKey: queryKeys.bookings.today(),
    queryFn: bookingService.getToday,
    refetchInterval: 1000 * 60,
  });

export const useBooking = (id: string) =>
  useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: () => bookingService.getById(id),
    enabled: !!id,
  });

export const useMechanicBookings = (mechanicId: string) =>
  useQuery({
    queryKey: queryKeys.bookings.byMechanic(mechanicId),
    queryFn: () => bookingService.getByMechanic(mechanicId),
    enabled: !!mechanicId,
  });

export const useCustomerBookings = (userId: string) =>
  useQuery({
    queryKey: queryKeys.bookings.byCustomer(userId),
    queryFn: () => bookingService.getByCustomer(userId),
    enabled: !!userId,
  });

export const useCreateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => bookingService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.bookings.all }),
  });
};

export const useUpdateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookingPayload }) =>
      bookingService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.bookings.all }),
  });
};

export const useUpdateBookingStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, mechanicNotes }: { id: string; status: string; mechanicNotes?: string }) =>
      bookingService.updateStatus(id, status, mechanicNotes),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.bookings.all }),
  });
};

export const useAssignMechanic = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, mechanicId }: { bookingId: string; mechanicId: string }) =>
      bookingService.assignMechanic(bookingId, mechanicId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.bookings.all }),
  });
};
