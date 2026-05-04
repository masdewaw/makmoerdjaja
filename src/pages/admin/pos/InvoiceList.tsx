import { useState } from 'react';
import { useInvoices } from '@/hooks/useInvoices';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Search, Receipt, Calendar, User, ArrowRight, Filter, Download, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DateRange } from "react-day-picker";

import { startOfDay, endOfDay } from 'date-fns';

export default function InvoiceList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [paymentMethod, setPaymentMethod] = useState<string>('all');
  
  const { data: invoices = [], isLoading } = useInvoices();

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoice_number.toLowerCase().includes(search.toLowerCase()) || 
                          inv.customer_name.toLowerCase().includes(search.toLowerCase());
    
    const invDate = parseISO(inv.created_at);
    const matchesDate = (!dateRange.from || invDate >= startOfDay(dateRange.from)) && 
                        (!dateRange.to || invDate <= endOfDay(dateRange.to));
    
    const matchesPayment = paymentMethod === 'all' || inv.payment_method === paymentMethod;

    return matchesSearch && matchesDate && matchesPayment;
  });

  const exportToCSV = () => {
    const headers = ['Invoice Number', 'Date', 'Customer Name', 'Phone', 'Payment Method', 'Total', 'Status'];
    const rows = filteredInvoices.map(inv => [
      inv.invoice_number,
      format(parseISO(inv.created_at), 'yyyy-MM-dd HH:mm'),
      inv.customer_name,
      inv.customer_phone || '-',
      inv.payment_method,
      inv.total,
      inv.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Invoices_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-8 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">Riwayat Transaksi</h1>
          <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest flex items-center gap-2">
            <Receipt className="w-4 h-4" /> Daftar Invoice & Penjualan Kasir
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative group min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Cari nomor invoice atau pelanggan..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 bg-white border-none rounded-xl shadow-sm font-bold"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-12 px-6 rounded-xl bg-white border-gray-200 font-bold gap-2">
                <Filter className="w-4 h-4" /> 
                { (dateRange.from || paymentMethod !== 'all') ? (
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                ) : null }
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[320px] p-6 rounded-3xl shadow-2xl border-none space-y-6" align="end">
              <div className="flex items-center justify-between">
                <h3 className="font-black uppercase tracking-widest text-xs text-gray-400">Filter Transaksi</h3>
                {(dateRange.from || paymentMethod !== 'all') && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => { setDateRange({}); setPaymentMethod('all'); }}
                    className="h-7 px-2 text-[10px] font-black uppercase text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <X className="w-3 h-3 mr-1" /> Reset
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Metode Pembayaran</label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="h-11 rounded-xl bg-gray-50 border-none font-bold">
                    <SelectValue placeholder="Semua Metode" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                    <SelectItem value="all">Semua Metode</SelectItem>
                    <SelectItem value="cash">Tunai (Cash)</SelectItem>
                    <SelectItem value="qris">QRIS</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Pilih Tanggal</label>
                <div className="bg-gray-50 rounded-2xl p-2 border border-gray-100">
                  <CalendarUI
                    mode="range"
                    selected={{
                      from: dateRange.from,
                      to: dateRange.to
                    }}
                    onSelect={(range: DateRange | undefined) => setDateRange(range || {})}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button 
            variant="outline" 
            onClick={exportToCSV}
            className="h-12 px-6 rounded-xl bg-white border-gray-200 font-bold gap-2 hover:bg-black hover:text-white transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center bg-white rounded-[2.5rem] border border-gray-100">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="hover:bg-transparent border-none">
                <TableHead className="h-16 px-8 text-[10px] font-black uppercase tracking-widest">Waktu & Invoice</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest">Customer</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest">Pembayaran</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest text-right">Total</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest text-right px-8">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((inv) => (
                <TableRow key={inv.id} className="group border-gray-50 hover:bg-gray-50/30 transition-colors">
                  <TableCell className="px-8 py-6">
                    <div className="space-y-1">
                      <p className="font-black text-gray-900 uppercase tracking-tight">{inv.invoice_number}</p>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(inv.created_at), 'dd MMM yyyy, HH:mm', { locale: idLocale })}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/5 flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{inv.customer_name}</p>
                        <p className="text-[10px] text-gray-400 font-bold">{inv.customer_phone || '-'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="outline" className="uppercase font-black text-[9px] h-5 w-fit border-gray-200 bg-gray-50">
                        {inv.payment_method}
                      </Badge>
                      <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">{inv.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <p className="font-black text-gray-900">Rp {inv.total.toLocaleString('id-ID')}</p>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">{inv.items?.length || 0} Items</p>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all group-hover:translate-x-1"
                      onClick={() => navigate(`/admin/pos/invoice/${inv.id}`)}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
