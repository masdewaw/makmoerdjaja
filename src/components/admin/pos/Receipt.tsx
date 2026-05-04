import { forwardRef } from 'react';
import type { Invoice } from '@/types/pos';
import { format, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { APP_NAME } from '@/lib/constants';

interface ReceiptProps {
  invoice: Invoice;
}

const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(({ invoice }, ref) => {
  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'dd MMM yyyy, HH:mm', { locale: idLocale });
    } catch {
      return dateStr;
    }
  };

  return (
    <div 
      ref={ref} 
      id="receipt-node"
      className="bg-white text-black p-8 max-w-[400px] mx-auto font-mono text-[13px] leading-relaxed border shadow-lg"
    >
      <div className="text-center space-y-1 mb-6">
        <h1 className="text-xl font-black uppercase tracking-tighter">{APP_NAME}</h1>
        <p className="text-[11px] font-bold">Jl. Raya Bengkel No. 123, Medan</p>
        <p className="text-[11px]">WA: 0812-3456-7890</p>
      </div>

      <div className="border-t border-dashed border-gray-300 py-3 space-y-1">
        <div className="flex justify-between">
          <span>No:</span>
          <span className="font-bold">{invoice.invoice_number}</span>
        </div>
        <div className="flex justify-between">
          <span>Tgl:</span>
          <span>{formatDate(invoice.created_at)}</span>
        </div>
        <div className="flex justify-between">
          <span>Kasir:</span>
          <span>Admin</span>
        </div>
      </div>

      <div className="border-t border-dashed border-gray-300 py-3 space-y-1">
        <div className="flex justify-between">
          <span>Customer:</span>
          <span className="font-bold">{invoice.customer_name}</span>
        </div>
        {invoice.booking?.plate_number && (
          <div className="flex justify-between">
            <span>Motor:</span>
            <span>{invoice.booking.vehicle_type} - {invoice.booking.plate_number}</span>
          </div>
        )}
      </div>

      <div className="border-t border-dashed border-gray-300 py-3">
        <div className="space-y-3">
          {invoice.items?.map((item, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="flex justify-between font-bold">
                <span className="flex-1 pr-4">{item.item_name}</span>
                <span>{item.subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>{item.quantity} x {item.unit_price.toLocaleString('id-ID')}</span>
                <span className="italic uppercase tracking-tighter">({item.item_type.replace('_', ' ')})</span>
              </div>
              {item.item_note && (
                <p className="text-[10px] text-gray-400 italic">Note: {item.item_note}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-dashed border-gray-300 py-3 space-y-1">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{invoice.subtotal.toLocaleString('id-ID')}</span>
        </div>
        {invoice.discount > 0 && (
          <div className="flex justify-between text-red-500">
            <span>Diskon</span>
            <span>-{invoice.discount.toLocaleString('id-ID')}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-black pt-2 border-t border-gray-100 mt-2">
          <span>TOTAL</span>
          <span>{invoice.total.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-gray-300 py-3 space-y-1">
        <div className="flex justify-between">
          <span className="uppercase tracking-widest text-[11px] font-bold">{invoice.payment_method}</span>
          <span>{invoice.amount_paid.toLocaleString('id-ID')}</span>
        </div>
        {invoice.payment_method === 'cash' && (
          <div className="flex justify-between">
            <span>Kembali</span>
            <span>{invoice.change_amount.toLocaleString('id-ID')}</span>
          </div>
        )}
      </div>

      <div className="text-center mt-8 pt-4 border-t border-dashed border-gray-300">
        <p className="font-bold">Terima kasih atas</p>
        <p className="font-bold">kepercayaan Anda! 🙏</p>
        <p className="text-[10px] text-gray-400 mt-4 italic">Bawa struk ini untuk klaim garansi servis</p>
      </div>
    </div>
  );
});

Receipt.displayName = 'Receipt';

export default Receipt;
