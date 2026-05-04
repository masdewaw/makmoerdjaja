import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Banknote, CreditCard, ArrowRight, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  paymentMethod: 'cash' | 'qris';
  onSubmit: (amountPaid: number, changeAmount: number) => void;
}

export default function PaymentModal({ isOpen, onClose, total, paymentMethod, onSubmit }: PaymentModalProps) {
  const [amountPaid, setAmountPaid] = useState<number>(0);

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setAmountPaid(paymentMethod === 'qris' ? total : 0);
    }
  }

  const changeAmount = paymentMethod === 'cash' ? Math.max(0, amountPaid - total) : 0;

  const quickCashOptions = [20000, 50000, 100000, 200000, 500000];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white border-none rounded-[2rem] shadow-2xl">
        <div className="bg-primary p-8 text-primary-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
              {paymentMethod === 'cash' ? <Banknote className="w-8 h-8" /> : <CreditCard className="w-8 h-8" />}
              Pembayaran {paymentMethod === 'cash' ? 'Tunai' : 'QRIS'}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-8 space-y-1">
            <p className="text-primary-foreground/60 font-bold uppercase tracking-widest text-xs">Total Tagihan</p>
            <p className="text-5xl font-black tracking-tighter">Rp {total.toLocaleString('id-ID')}</p>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {paymentMethod === 'cash' && (
            <>
              <div className="space-y-4">
                <Label className="text-sm font-black uppercase tracking-widest text-gray-400">Nominal Tunai</Label>
                <div className="relative">

                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-2xl text-gray-400">Rp</span>
                  <NumberInput 
                    value={amountPaid}
                    onChange={setAmountPaid}
                    className="h-20 pl-20 pr-8 text-3xl font-black rounded-3xl bg-gray-50 border-none focus-visible:ring-2 focus-visible:ring-primary/20"
                    placeholder="0"
                    autoFocus
                  />
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {quickCashOptions.map(opt => (
                    <Button 
                      key={opt}
                      variant="outline"
                      onClick={() => setAmountPaid(opt)}
                      className={cn(
                        "h-10 px-4 rounded-xl font-bold transition-all",
                        amountPaid === opt ? "bg-black text-white border-black" : "bg-white text-gray-600 hover:border-black"
                      )}
                    >
                      {opt.toLocaleString('id-ID')}
                    </Button>
                  ))}
                  <Button 
                    variant="outline"
                    onClick={() => setAmountPaid(total)}
                    className="h-10 px-4 rounded-xl font-black bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-white"
                  >
                    Uang Pas
                  </Button>
                </div>
              </div>

              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex justify-between items-center">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Kembalian</p>
                  <p className={cn(
                    "text-2xl font-black tracking-tight",
                    changeAmount > 0 ? "text-primary" : "text-gray-300"
                  )}>
                    Rp {changeAmount.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Wallet className="w-6 h-6 text-gray-400" />
                </div>
              </div>
            </>
          )}

          {paymentMethod === 'qris' && (
            <div className="space-y-6 py-4">
              <div className="aspect-square w-64 mx-auto bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-4 text-center p-8">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <CreditCard className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Scan QRIS Dinamis</p>
                  <p className="text-xs text-gray-400 mt-1">Pastikan nominal yang dibayar sesuai dengan total tagihan.</p>
                </div>
              </div>
            </div>
          )}

          <Button 
            disabled={amountPaid < total}
            onClick={() => onSubmit(amountPaid, changeAmount)}
            className="w-full h-16 rounded-2xl bg-black text-white font-black text-lg gap-3 shadow-xl shadow-black/10 hover:translate-y-[-2px] active:translate-y-[0px] transition-all"
          >
            SELESAIKAN TRANSAKSI
            <ArrowRight className="w-6 h-6" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
