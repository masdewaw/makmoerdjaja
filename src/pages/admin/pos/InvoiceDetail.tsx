import { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoice } from '@/hooks/useInvoices';
import { Button } from '@/components/ui/button';
import Receipt from '@/components/admin/pos/Receipt';
import { toPng } from 'html-to-image';
import { Loader2, ArrowLeft, Printer, Download } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: invoice, isLoading } = useInvoice(id!);
  const receiptRef = useRef<HTMLDivElement>(null);

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="mt-4 font-black text-gray-400 uppercase tracking-widest text-xs">Memuat Invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="font-black text-gray-900 uppercase tracking-widest">Invoice Tidak Ditemukan</p>
        <Button onClick={() => navigate('/admin/pos/kasir')} className="mt-4">Kembali ke Kasir</Button>
      </div>
    );
  }


  const handleDownload = async () => {
    if (!receiptRef.current) return;
    const dataUrl = await toPng(receiptRef.current);
    const link = document.createElement('a');
    link.download = `Invoice-${invoice.invoice_number}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-6">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => navigate(-1)}
              className="rounded-2xl w-12 h-12 bg-white border-gray-200 shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">Detail Invoice</h1>
              <p className="text-sm font-bold text-gray-400 mt-1 uppercase tracking-widest">{invoice.invoice_number}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="h-12 rounded-xl bg-white border-gray-200 font-bold gap-2 px-6 shadow-sm"
              onClick={handlePrint}
            >
              <Printer className="w-4 h-4" /> Cetak
            </Button>
            <Button 
              variant="outline" 
              className="h-12 rounded-xl bg-white border-gray-200 font-bold gap-2 px-6 shadow-sm"
              onClick={handleDownload}
            >
              <Download className="w-4 h-4" /> Simpan
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            {/* Transaction Summary Card */}
            <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
              <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-6">Informasi Transaksi</h3>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Status Pembayaran</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="font-bold text-gray-900 uppercase text-sm">{invoice.status}</span>
                  </div>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Metode Pembayaran</p>
                  <p className="font-bold text-gray-900 uppercase text-sm">{invoice.payment_method}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Waktu Transaksi</p>
                  <p className="font-bold text-gray-900 text-sm">
                    {format(parseISO(invoice.created_at), 'EEEE, dd MMMM yyyy HH:mm', { locale: idLocale })}
                  </p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Bayar</p>
                  <p className="font-black text-primary text-xl">Rp {invoice.total.toLocaleString('id-ID')}</p>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-gray-50">
                <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs">Rincian Item</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {invoice.items?.map((item, idx) => (
                  <div key={idx} className="p-6 flex justify-between items-center hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center font-black text-gray-300 text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{item.item_name}</p>
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-0.5">
                          {item.item_type.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">Rp {item.subtotal.toLocaleString('id-ID')}</p>
                      <p className="text-[11px] text-gray-400">{item.quantity} x {item.unit_price.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-8 bg-gray-50 flex flex-col items-end gap-2">
                <div className="flex justify-between w-64 text-sm font-bold text-gray-500">
                  <span>Subtotal</span>
                  <span>Rp {invoice.subtotal.toLocaleString('id-ID')}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between w-64 text-sm font-bold text-red-500">
                    <span>Diskon</span>
                    <span>-Rp {invoice.discount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between w-64 pt-4 mt-2 border-t border-gray-200 items-center">
                  <span className="font-black text-gray-900">GRAND TOTAL</span>
                  <span className="font-black text-primary text-xl tracking-tighter">Rp {invoice.total.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <h3 className="font-black text-gray-900 uppercase tracking-widest text-[10px] mb-6 self-start pl-2">Preview Struk Digital</h3>
            <Receipt ref={receiptRef} invoice={invoice} />
          </div>
        </div>
      </div>
    </div>
  );
}
