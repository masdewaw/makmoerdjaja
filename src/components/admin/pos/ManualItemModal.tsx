import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Wrench, Package } from 'lucide-react'

interface ManualItemModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (name: string, price: number, type: 'service' | 'part_customer') => void
  type: 'service' | 'part_customer'
}

export default function ManualItemModal({ isOpen, onClose, onAdd, type }: ManualItemModalProps) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  const handleClose = () => {
    setName('')
    setPrice('')
    onClose()
  }

  const handleAdd = () => {
    const numericPrice = parseInt(price.replace(/\D/g, '') || '0')
    if (name && numericPrice >= 0) {
      onAdd(name, numericPrice, type)
      onClose()
    }
  }

  const isService = type === 'service'

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] rounded-[2.5rem] p-8">
        <DialogHeader>
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            {isService ? (
              <Wrench className="w-6 h-6 text-primary" />
            ) : (
              <Package className="w-6 h-6 text-primary" />
            )}
          </div>
          <DialogTitle className="font-display font-black text-2xl text-gray-900 leading-none">
            {isService ? 'Jasa Manual' : 'Part Customer'}
          </DialogTitle>
          <p className="text-gray-400 text-sm font-medium mt-2">
            {isService 
              ? 'Tambahkan layanan jasa yang tidak ada di daftar.' 
              : 'Tambahkan biaya jasa pasang untuk part bawaan pelanggan.'}
          </p>
        </DialogHeader>

        <div className="space-y-6 py-6">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">
              Nama {isService ? 'Jasa' : 'Part'} *
            </Label>
            <Input
              placeholder={isService ? 'Contoh: Tune Up Karburator' : 'Contoh: Oli Mesin (Bawaan)'}
              value={name}
              onChange={(e) => setName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
              className="h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium px-5"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">
              Harga Jasa (Rp) *
            </Label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-gray-400">Rp</span>
              <Input
                placeholder="0"
                value={price}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/\D/g, '')
                  const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                  setPrice(formattedValue)
                }}
                className="h-14 bg-gray-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 font-medium pl-12 pr-5"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={handleClose}
            className="h-14 px-8 rounded-2xl font-bold text-gray-500"
          >
            Batal
          </Button>
          <Button
            onClick={handleAdd}
            disabled={!name || !price}
            className="h-14 px-8 rounded-2xl font-black bg-black text-white hover:bg-gray-800 transition-all flex-1"
          >
            Tambah Ke Keranjang
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
