import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useCreateInvoice, useInvoiceNumber } from '@/hooks/useInvoices';
import ItemPanel from '@/components/admin/pos/ItemPanel';
import CartPanel from '@/components/admin/pos/CartPanel';
import PaymentModal from '@/components/admin/pos/PaymentModal';
import { toast } from 'sonner';
import type { PaymentMethod } from '@/types/pos';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Booking } from '@/types';

export default function Kasir() {
  const navigate = useNavigate();
  const { items, subtotal, addItem, removeItem, updateQty, clearCart } = useCart();
  const { data: nextInvoiceNumber, refetch: refetchInvoiceNumber } = useInvoiceNumber();
  const createInvoiceMutation = useCreateInvoice();

  const [customerName, setCustomerName] = useState('Pelanggan Umum');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | undefined>(undefined);
  const [discount, setDiscount] = useState(0);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  const receiptRef = useRef<HTMLDivElement>(null);

  const total = Math.max(0, subtotal - discount);

  const handlePay = (method: PaymentMethod) => {
    if (!customerName) {
      toast.error('Masukkan nama pelanggan');
      return;
    }
    setPaymentMethod(method);
    setIsPaymentModalOpen(true);
  };

  const handleSelectBooking = (booking: Booking) => {
    // 1. Fill customer info
    const name = booking.guest_name || booking.customer?.full_name || 'Pelanggan';
    const phone = booking.guest_phone || booking.customer?.phone || '';
    setCustomerName(name);
    // Strip '62' if exists for consistency with existing input
    setCustomerPhone(phone.startsWith('62') ? phone.slice(2) : phone);
    setSelectedBookingId(booking.id);

    // 2. Add service from booking to cart
    if (booking.service) {
      addItem({
        item_type: 'service',
        service_id: booking.service.id,
        item_name: booking.service.name,
        unit_price: booking.service.sell_price || 0,
        quantity: 1
      });
      toast.success(`Booking ${name} berhasil dimuat`);
    }
  };

  const handleSubmitTransaction = async (amountPaid: number, changeAmount: number) => {
    try {
      const invoiceData = {
        invoice_number: nextInvoiceNumber || `INV-${Date.now()}`,
        booking_id: selectedBookingId,
        customer_name: customerName,
        customer_phone: customerPhone ? `62${customerPhone}` : undefined,
        subtotal,
        discount,
        total,
        payment_method: paymentMethod,
        amount_paid: amountPaid,
        change_amount: changeAmount,
        status: 'paid' as const,
      };

      const invoiceId = await createInvoiceMutation.mutateAsync({
        invoice: invoiceData,
        cartItems: items
      });

      toast.success('Transaksi Berhasil!');
      
      // Handle receipt logic (simplified for now, can be expanded to show modal)
      setIsPaymentModalOpen(false);
      
      // Cleanup
      clearCart();
      setCustomerName('Pelanggan Umum');
      setCustomerPhone('');
      setSelectedBookingId(undefined);
      setDiscount(0);
      refetchInvoiceNumber();
      
      // Optional: Redirect to Invoice Detail
      navigate(`/admin/pos/invoice/${invoiceId}`);
    } catch (error) {
      console.error(error);
      toast.error('Gagal memproses transaksi');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 flex-shrink-0">
        <div className="flex items-center gap-6">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/admin')}
            className="rounded-xl hover:bg-gray-50"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none uppercase">Kasir / POS</h1>
            <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">
              {nextInvoiceNumber || 'Generating...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Waktu Sekarang</p>
            <p className="text-sm font-bold text-gray-900">{currentTime.toLocaleTimeString('id-ID')}</p>
          </div>
          <div className="h-10 w-[1px] bg-gray-100 mx-2" />
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border-2 border-white shadow-sm">
            <span className="font-black text-primary text-xs">AD</span>
          </div>
        </div>
      </header>

      {/* Main Content Split Layout */}
      <main className="flex-1 flex min-h-0 p-6 gap-6">
        {/* Left: Items Panel */}
        <div className="flex-1 min-w-0">
          <ItemPanel onAddItem={addItem} />
        </div>

        {/* Right: Cart Panel */}
        <div className="w-[450px] flex-shrink-0">
          <CartPanel 
            items={items}
            subtotal={subtotal}
            discount={discount}
            setDiscount={setDiscount}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            onUpdateQty={updateQty}
            onRemoveItem={removeItem}
            onPay={handlePay}
            onSelectBooking={handleSelectBooking}
          />
        </div>
      </main>

      {/* Hidden Receipt for capturing */}
      <div className="hidden">
        <div ref={receiptRef}>
          {/* We'll pass the real invoice data here after creation if needed, 
              but for now we redirect to detail page for printing */}
        </div>
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        total={total}
        paymentMethod={paymentMethod}
        onSubmit={handleSubmitTransaction}
      />

      {createInvoiceMutation.isPending && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white p-8 rounded-[2.5rem] flex flex-col items-center gap-4 shadow-2xl">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="font-black text-gray-900 uppercase tracking-widest text-xs animate-pulse">Memproses Transaksi...</p>
          </div>
        </div>
      )}
    </div>
  );
}
