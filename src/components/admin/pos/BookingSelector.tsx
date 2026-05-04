import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Calendar, Wrench, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import type { Booking } from '@/types';

interface BookingSelectorProps {
  onSelect: (booking: Booking) => void;
}

export default function BookingSelector({ onSelect }: BookingSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings', 'un-invoiced'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          customer:users!user_id(*),
          service:services(*)
        `)
        .in('status', ['confirmed', 'done', 'in_progress'])
        .order('booking_date', { ascending: false });

      if (error) throw error;

      // Filter out bookings that already have an invoice
      const { data: invoicedBookings } = await supabase
        .from('invoices')
        .select('booking_id')
        .not('booking_id', 'is', null);
      
      const invoicedIds = new Set(invoicedBookings?.map(i => i.booking_id) || []);
      return (data || []).filter(b => !invoicedIds.has(b.id));
    },
    enabled: open
  });

  const filteredBookings = bookings.filter(b => {
    const name = (b.guest_name || b.customer?.full_name || '').toLowerCase();
    const plate = (b.plate_number || '').toLowerCase();
    return name.includes(search.toLowerCase()) || plate.includes(search.toLowerCase());
  });

  const handleSelect = (booking: Booking) => {
    onSelect(booking);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-12 w-full rounded-xl border-dashed border-2 border-primary/20 text-primary hover:bg-primary/5 font-bold gap-2">
          <Calendar className="w-4 h-4" /> PILIH DARI BOOKING
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
        <div className="bg-primary p-8 text-primary-foreground">
          <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
            <Calendar className="w-8 h-8" /> Cari Data Booking
          </DialogTitle>
          <p className="text-primary-foreground/60 text-xs font-bold uppercase tracking-widest mt-1">Pilih antrean atau service yang sudah selesai</p>
        </div>

        <div className="p-6 border-b border-gray-50">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Cari nama pelanggan atau plat nomor..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium"
            />
          </div>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="p-6 space-y-3">
            {isLoading ? (
              <div className="text-center py-10 text-gray-400 font-bold animate-pulse">Memuat data booking...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-10 text-gray-400 font-bold">Tidak ada booking aktif</div>
            ) : (
              filteredBookings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleSelect(b)}
                  className="w-full text-left p-5 bg-gray-50 hover:bg-white border border-transparent hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 rounded-3xl transition-all group"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black px-2 py-0.5 bg-black text-white rounded-md tracking-tighter uppercase">{b.plate_number}</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          {format(new Date(b.booking_date), 'dd MMM yyyy', { locale: id })}
                        </span>
                      </div>
                      <h4 className="font-black text-gray-900 text-lg uppercase tracking-tight group-hover:text-primary transition-colors">
                        {b.guest_name || b.customer?.full_name}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">Status</span>
                      <span className="text-xs font-black text-primary uppercase">{b.status}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-gray-100">
                        <Wrench className="w-4 h-4 text-gray-400" />
                      </div>
                      <span className="text-sm font-bold text-gray-600">{b.service?.name}</span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
