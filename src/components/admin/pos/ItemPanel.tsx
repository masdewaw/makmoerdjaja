import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useInventory } from '@/hooks/useInventory';
import { useFnbItems } from '@/hooks/useFnb';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Wrench, Package, Coffee, User, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CartItem } from '@/types/pos';
import ManualItemModal from './ManualItemModal';

interface ItemPanelProps {
  onAddItem: (item: Omit<CartItem, 'tempId' | 'subtotal'>) => void;
}

export default function ItemPanel({ onAddItem }: ItemPanelProps) {
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState<{ isOpen: boolean; type: 'service' | 'part_customer' }>({
    isOpen: false,
    type: 'service'
  });
  
  // Data fetching
  const { data: services = [] } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const { data } = await supabase.from('services').select('*').eq('is_active', true);
      return data || [];
    }
  });
  
  const { data: spareParts = [] } = useInventory();
  const { data: fnbItems = [] } = useFnbItems();

  const filteredServices = services.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
  const filteredParts = spareParts.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase()));
  const filteredFnb = fnbItems.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-50">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Cari layanan, part, atau menu..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium"
          />
        </div>
      </div>

      <Tabs defaultValue="service" className="flex-1 flex flex-col min-h-0">
        <div className="px-6 pt-4">
          <TabsList className="w-full bg-gray-50 p-1 rounded-2xl h-14 border border-gray-100">
            <TabsTrigger value="service" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2 font-bold">
              <Wrench className="w-4 h-4" /> Service
            </TabsTrigger>
            <TabsTrigger value="sparepart" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2 font-bold">
              <Package className="w-4 h-4" /> Sparepart
            </TabsTrigger>
            <TabsTrigger value="fnb" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2 font-bold">
              <Coffee className="w-4 h-4" /> F&B
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2 font-bold">
              <User className="w-4 h-4" /> Part Cust
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1 px-6 py-4">
          <TabsContent value="service" className="m-0 space-y-4 outline-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
              {filteredServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => onAddItem({
                    item_type: 'service',
                    service_id: service.id,
                    item_name: service.name,
                    unit_price: service.sell_price || 0, // Assume price field
                    quantity: 1
                  })}
                  className="flex flex-col items-start p-4 bg-gray-50 hover:bg-primary/5 border border-transparent hover:border-primary/20 rounded-2xl transition-all text-left group"
                >
                  <span className="font-bold text-gray-900 group-hover:text-primary transition-colors">{service.name}</span>
                  <span className="text-sm font-black text-primary mt-1">Rp {service.sell_price?.toLocaleString('id-ID') || 0}</span>
                </button>
              ))}
              <Button 
                variant="outline" 
                className="h-24 rounded-2xl border-dashed border-2 flex flex-col gap-2 text-gray-400 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all"
                onClick={() => setModalState({ isOpen: true, type: 'service' })}
              >
                <Plus className="w-5 h-5" />
                <span className="font-bold text-xs uppercase tracking-widest">Jasa Manual</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="sparepart" className="m-0 space-y-4 outline-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
              {filteredParts.map((part) => (
                <button
                  key={part.id}
                  disabled={part.stock <= 0}
                  onClick={() => onAddItem({
                    item_type: 'part_bengkel',
                    spare_part_id: part.id,
                    item_name: part.name,
                    unit_price: part.sell_price,
                    quantity: 1,
                    item_note: part.brand
                  })}
                  className={cn(
                    "flex flex-col items-start p-4 bg-gray-50 border border-transparent rounded-2xl transition-all text-left group",
                    part.stock <= 0 ? "opacity-50 cursor-not-allowed" : "hover:bg-primary/5 hover:border-primary/20"
                  )}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className="font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{part.name}</span>
                    <Badge variant={part.stock <= part.min_stock ? 'destructive' : 'secondary'} className="text-[10px] h-5">
                      Stok: {part.stock}
                    </Badge>
                  </div>
                  <span className="text-xs text-gray-400 font-medium mb-1">{part.brand}</span>
                  <span className="text-sm font-black text-primary">Rp {part.sell_price.toLocaleString('id-ID')}</span>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="fnb" className="m-0 space-y-4 outline-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
              {filteredFnb.map((fnb) => (
                <button
                  key={fnb.id}
                  onClick={() => onAddItem({
                    item_type: 'fnb',
                    fnb_item_id: fnb.id,
                    item_name: fnb.name,
                    unit_price: fnb.sell_price,
                    quantity: 1,
                    item_note: fnb.category
                  })}
                  className="flex flex-col items-start p-4 bg-gray-50 hover:bg-primary/5 border border-transparent hover:border-primary/20 rounded-2xl transition-all text-left group"
                >
                  <div className="flex justify-between items-start w-full">
                    <span className="font-bold text-gray-900 group-hover:text-primary transition-colors">{fnb.name}</span>
                    <Badge variant="outline" className="text-[10px] h-5 capitalize">{fnb.category}</Badge>
                  </div>
                  <span className="text-sm font-black text-primary mt-1">Rp {fnb.sell_price.toLocaleString('id-ID')}</span>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="manual" className="m-0 space-y-4 outline-none">
            <div className="p-8 border-2 border-dashed border-gray-100 rounded-3xl text-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                <User className="w-8 h-8 text-gray-300" />
              </div>
              <div>
                <h4 className="font-black text-gray-900">Part Bawaan Customer</h4>
                <p className="text-sm text-gray-400">Gunakan ini jika pelanggan membawa sparepart sendiri dan hanya membayar jasa pasang.</p>
              </div>
              <Button 
                className="w-full h-12 rounded-xl bg-black text-white font-bold"
                onClick={() => setModalState({ isOpen: true, type: 'part_customer' })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Jasa Pasang Part
              </Button>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <ManualItemModal 
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
        type={modalState.type}
        onAdd={(name, price, type) => {
          onAddItem({
            item_type: type,
            item_name: name,
            unit_price: price,
            quantity: 1
          });
        }}
      />
    </div>
  );
}
