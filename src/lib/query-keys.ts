import type { BookingFilters } from '@/types';

export const queryKeys = {
  profile: ['profile'] as const,

  bookings: {
    all: ['bookings'] as const,
    lists: () => [...queryKeys.bookings.all, 'list'] as const,
    list: (filters: BookingFilters) => [...queryKeys.bookings.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.bookings.all, 'detail', id] as const,
    byMechanic: (mechanicId: string) => [...queryKeys.bookings.all, 'mechanic', mechanicId] as const,
    byCustomer: (customerId: string) => [...queryKeys.bookings.all, 'customer', customerId] as const,
    today: () => [...queryKeys.bookings.all, 'today'] as const,
  },

  services: {
    all: ['services'] as const,
    active: () => [...queryKeys.services.all, 'active'] as const,
  },

  mechanics: {
    all: ['mechanics'] as const,
    active: () => [...queryKeys.mechanics.all, 'active'] as const,
  },

  customers: {
    all: ['customers'] as const,
    detail: (id: string) => [...queryKeys.customers.all, id] as const,
  },
} as const;
