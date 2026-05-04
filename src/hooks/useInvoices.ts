import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { posService } from '@/services/pos.service';
import type { Invoice, CartItem } from '@/types/pos';

const INVOICE_KEYS = {
  all: ['invoices'] as const,
  list: () => [...INVOICE_KEYS.all, 'list'] as const,
  detail: (id: string) => [...INVOICE_KEYS.all, 'detail', id] as const,
};

export const useInvoices = () =>
  useQuery({
    queryKey: INVOICE_KEYS.list(),
    queryFn: posService.getAllInvoices,
  });

export const useInvoice = (id: string) =>
  useQuery({
    queryKey: INVOICE_KEYS.detail(id),
    queryFn: () => posService.getInvoiceById(id),
    enabled: !!id,
  });

export const useInvoiceByBooking = (bookingId: string) =>
  useQuery({
    queryKey: [...INVOICE_KEYS.all, 'booking', bookingId],
    queryFn: () => posService.getInvoiceByBookingId(bookingId),
    enabled: !!bookingId,
  });

export const useCreateInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ invoice, cartItems }: { invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at' | 'items'>, cartItems: CartItem[] }) =>
      posService.createInvoice(invoice, cartItems),
    onSuccess: () => qc.invalidateQueries({ queryKey: INVOICE_KEYS.all }),
  });
};

export const useUpdateInvoiceStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'paid' | 'cancelled' }) =>
      posService.updateInvoiceStatus(id, status),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: INVOICE_KEYS.all });
      qc.invalidateQueries({ queryKey: INVOICE_KEYS.detail(variables.id) });
      // Also invalidate inventory/fnb as stock might have changed
      qc.invalidateQueries({ queryKey: ['inventory'] });
      qc.invalidateQueries({ queryKey: ['fnb'] });
    },
  });
};

export const useInvoiceNumber = () =>
  useQuery({
    queryKey: ['invoice-number'],
    queryFn: posService.generateInvoiceNumber,
    // Do not cache or refetch on window focus to ensure unique numbers
    staleTime: 0,
    gcTime: 0,
  });
