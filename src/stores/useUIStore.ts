import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { BookingFilters } from '@/types';

interface UIStore {
  // Admin sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Filter booking list
  bookingFilters: BookingFilters;
  setBookingFilter: (key: keyof BookingFilters, value: string) => void;
  resetBookingFilters: () => void;
}

const defaultBookingFilters: BookingFilters = {
  status: 'all',
  date: '',
  mechanicId: '',
  userId: '',
};

export const useUIStore = create<UIStore>()(
  devtools(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      bookingFilters: defaultBookingFilters,
      setBookingFilter: (key, value) =>
        set((s) => ({ bookingFilters: { ...s.bookingFilters, [key]: value } })),
      resetBookingFilters: () => set({ bookingFilters: defaultBookingFilters }),
    }),
    { name: 'ui-store' }
  )
);
