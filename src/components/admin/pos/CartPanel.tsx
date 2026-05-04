import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Trash2, Minus, Plus, CreditCard, Banknote, User, Info, Percent } from 'lucide-react';
import type { CartItem, PaymentMethod } from '@/types/pos';
import type { Booking } from '@/types';
import BookingSelector from './BookingSelector';

interface CartPanelProps {
  items: CartItem[];
  subtotal: number;
  discount: number;
  setDiscount: (val: number) => void;
  customerName: string;
  setCustomerName: (val: string) => void;
  customerPhone: string;
  setCustomerPhone: (val: string) => void;
  onUpdateQty: (tempId: string, qty: number) => void;
  onRemoveItem: (tempId: string) => void;
  onPay: (method: PaymentMethod) => void;
  onSelectBooking: (booking: Booking) => void;
}

export default function CartPanel({
  items,
  subtotal,
  discount,
  setDiscount,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  onUpdateQty,
  onRemoveItem,
  onPay,
  onSelectBooking,
}: CartPanelProps) {
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      {/* Header / Customer Info */}
      <div className="p-6 border-b border-gray-50 space-y-4">
        <h2 className="font-display font-black text-2xl text-gray-900 tracking-tight">Checkout</h2>
        <BookingSelector onSelect={onSelectBooking} />
        <div className="grid grid-cols-2 gap-3">
          <div className="relative group">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Nama Customer" 
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
              className="pl-10 h-12 bg-gray-50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 font-bold text-sm"
            />
          </div>
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-gray-400 group-focus-within:text-primary transition-colors">62</div>
            <Input 
              placeholder="Nomor WA" 
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
              className="pl-10 h-12 bg-gray-50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 font-bold text-sm"
            />
          </div>
        </div>
      </div>

      {/* Cart Items */}
      <ScrollArea className="flex-1 px-6">
        <div className="py-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Info className="w-8 h-8 text-gray-200" />
              </div>
              <p className="text-gray-400 font-bold">Keranjang masih kosong</p>
              <p className="text-xs text-gray-300 mt-1">Pilih layanan atau part di panel kiri</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.tempId} className="group relative bg-gray-50/50 p-4 rounded-2xl border border-transparent hover:border-gray-100 hover:bg-gray-50 transition-all">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{item.item_name}</h4>
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-0.5">
                      {item.item_type.replace('_', ' ')}
                    </p>
                  </div>
                  <button 
                    onClick={() => onRemoveItem(item.tempId)}
                    className="text-gray-300 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex justify-between items-center mt-3">
                  <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-lg p-1">
                    <button 
                      onClick={() => onUpdateQty(item.tempId, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 rounded-md text-gray-500"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-black">{item.quantity}</span>
                    <button 
                      onClick={() => onUpdateQty(item.tempId, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 rounded-md text-gray-500"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block line-through">Rp {item.unit_price.toLocaleString('id-ID')}</span>
                    <span className="text-sm font-black text-gray-900">Rp {item.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Footer / Summary */}
      <div className="p-6 bg-gray-50/50 border-t border-gray-100 space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-bold text-gray-500">
            <span>Subtotal</span>
            <span>Rp {subtotal.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between items-center text-sm font-bold text-gray-500">
            <span className="flex items-center gap-2">Diskon <Percent className="w-3 h-3" /></span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Rp</span>
              <NumberInput 
                value={discount}
                onChange={setDiscount}
                className="w-24 h-8 bg-white border-gray-200 rounded-lg text-right font-black text-xs p-2"
              />
            </div>
          </div>
          <Separator className="bg-gray-200" />
          <div className="flex justify-between items-center pt-2">
            <span className="font-black text-gray-900 text-lg uppercase tracking-tighter">Total Bayar</span>
            <span className="font-black text-primary text-2xl tracking-tighter">Rp {total.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button 
            disabled={items.length === 0}
            onClick={() => onPay('cash')}
            className="h-14 rounded-2xl bg-white border-2 border-gray-200 text-gray-900 hover:bg-gray-50 font-black gap-2 shadow-sm"
          >
            <Banknote className="w-5 h-5 text-green-500" />
            CASH
          </Button>
          <Button 
            disabled={items.length === 0}
            onClick={() => onPay('qris')}
            className="h-14 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 font-black gap-2 shadow-lg shadow-primary/20"
          >
            <CreditCard className="w-5 h-5" />
            QRIS
          </Button>
        </div>
      </div>
    </div>
  );
}
