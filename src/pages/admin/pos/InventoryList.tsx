import { useState } from 'react';
import type { SparePart } from '@/types/pos';
import { useInventory, useCreateSparePart, useAddStock } from '@/hooks/useInventory';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle, 
  DialogTrigger
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Search, Plus, Package, ArrowUpRight, History } from 'lucide-react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { NumberInput } from '@/components/ui/number-input';

export default function InventoryList() {
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isStockOpen, setIsStockOpen] = useState(false);
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null);
  
  // Controlled States for Add Part
  const [newPart, setNewPart] = useState({
    name: '',
    brand: '',
    unit: '',
    buy_price: 0,
    sell_price: 0,
    stock: 0,
    min_stock: 0
  });

  // Controlled State for Stock Entry
  const [stockQuantity, setStockQuantity] = useState(0);
  const [stockNote, setStockNote] = useState('');
  
  const { data: spareParts = [], isLoading } = useInventory();
  const createMutation = useCreateSparePart();
  const addStockMutation = useAddStock();

  const filteredParts = spareParts.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddPart = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validasi Satuan hanya boleh huruf
    if (/[^a-zA-Z\s]/.test(newPart.unit)) {
      toast.error('Satuan hanya boleh berisi huruf');
      return;
    }

    // Validasi Stock Alert tidak boleh lebih besar dari Stock Awal
    if (newPart.min_stock > newPart.stock) {
      toast.error('Min. Stok (Alert) tidak boleh lebih besar dari Stok Awal');
      return;
    }

    const payload = {
      ...newPart,
      is_active: true
    };

    try {
      await createMutation.mutateAsync(payload);
      toast.success('Sparepart berhasil ditambahkan');
      setIsAddOpen(false);
      setNewPart({
        name: '',
        brand: '',
        unit: '',
        buy_price: 0,
        sell_price: 0,
        stock: 0,
        min_stock: 0
      });
    } catch (err) {
      console.error(err);
      toast.error('Gagal menambahkan sparepart');
    }
  };

  const handleUpdateStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (!selectedPart) return;
      await addStockMutation.mutateAsync({ id: selectedPart.id, quantity: stockQuantity, note: stockNote });
      toast.success('Stok berhasil diupdate');
      setIsStockOpen(false);
      setStockQuantity(0);
      setStockNote('');
    } catch (err) {
      console.error(err);
      toast.error('Gagal update stok');
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-8 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">Inventori Bengkel</h1>
          <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest flex items-center gap-2">
            <Package className="w-4 h-4" /> Manajemen Stok Sparepart & Oli
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative group min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Cari sparepart..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 bg-white border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 shadow-sm font-bold"
            />
          </div>
          
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-xl bg-black text-white font-black gap-2 shadow-lg shadow-black/10 transition-all hover:translate-y-[-2px] active:translate-y-[0px]">
                <Plus className="w-5 h-5" /> TAMBAH PART BARU
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl">
              <div className="bg-primary p-8 text-primary-foreground">
                <DialogTitle className="text-2xl font-black uppercase tracking-tighter">Master Sparepart Baru</DialogTitle>
                <p className="text-primary-foreground/60 text-xs font-bold uppercase tracking-widest mt-1">Lengkapi detail barang untuk manajemen stok</p>
              </div>
              <form onSubmit={handleAddPart} className="p-8 grid grid-cols-2 gap-6">
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nama Barang</label>
                  <Input 
                    value={newPart.name}
                    onChange={(e) => setNewPart({...newPart, name: e.target.value})}
                    required 
                    placeholder="Contoh: Oli Yamalube Sport" 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Brand / Merk</label>
                  <Input 
                    value={newPart.brand}
                    onChange={(e) => setNewPart({...newPart, brand: e.target.value})}
                    placeholder="Yamalube" 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Satuan</label>
                  <Input 
                    value={newPart.unit}
                    onChange={(e) => setNewPart({...newPart, unit: e.target.value.replace(/[^a-zA-Z\s]/g, '')})}
                    required 
                    placeholder="Pcs / Liter / Set" 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Harga Beli (Modal)</label>
                  <NumberInput 
                    value={newPart.buy_price}
                    onChange={(val) => setNewPart({...newPart, buy_price: val})}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Harga Jual</label>
                  <NumberInput 
                    value={newPart.sell_price}
                    onChange={(val) => setNewPart({...newPart, sell_price: val})}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Stok Awal</label>
                  <NumberInput 
                    value={newPart.stock}
                    onChange={(val) => setNewPart({...newPart, stock: val})}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Min. Stok (Alert)</label>
                  <NumberInput 
                    value={newPart.min_stock}
                    onChange={(val) => setNewPart({...newPart, min_stock: val})}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="col-span-2 pt-4">
                  <Button type="submit" className="w-full h-14 rounded-xl bg-black text-white font-black" disabled={createMutation.isPending}>
                    {createMutation.isPending ? <Loader2 className="animate-spin" /> : 'SIMPAN DATA'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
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
                <TableHead className="h-16 px-8 text-[10px] font-black uppercase tracking-widest">Informasi Barang</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest">Harga</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest text-center">Stok</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest text-right px-8">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParts.map((part) => (
                <TableRow key={part.id} className="group border-gray-50 hover:bg-gray-50/30 transition-colors">
                  <TableCell className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-white transition-colors border border-transparent group-hover:border-gray-100">
                        <Package className="w-6 h-6 text-gray-300" />
                      </div>
                      <div>
                        <p className="font-black text-gray-900 uppercase tracking-tight">{part.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md">{part.brand || 'No Brand'}</span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Unit: {part.unit}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-black text-primary">Rp {part.sell_price.toLocaleString('id-ID')}</p>
                      <p className="text-[10px] font-bold text-gray-400">Modal: Rp {part.buy_price.toLocaleString('id-ID')}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className={cn(
                        "text-lg font-black tracking-tighter",
                        part.stock <= part.min_stock ? "text-red-500" : "text-gray-900"
                      )}>
                        {part.stock}
                      </span>
                      {part.stock <= part.min_stock && (
                        <Badge variant="destructive" className="text-[8px] h-4 uppercase tracking-tighter animate-pulse">Low Stock</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl hover:bg-primary/10 hover:text-primary"
                        onClick={() => {
                          setSelectedPart(part);
                          setIsStockOpen(true);
                        }}
                      >
                        <ArrowUpRight className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="rounded-xl hover:bg-gray-100">
                        <History className="w-5 h-5 text-gray-400" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Stock Update Dialog */}
      <Dialog open={isStockOpen} onOpenChange={setIsStockOpen}>
        <DialogContent className="rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl max-w-[450px]">
          <div className="bg-black p-8 text-white">
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" /> Stock Entry
            </DialogTitle>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">{selectedPart?.name}</p>
          </div>
          <form onSubmit={handleUpdateStock} className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Jumlah Stok Baru (Tambah)</label>
              <div className="relative">
                <Plus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
                <NumberInput 
                  value={stockQuantity}
                  onChange={setStockQuantity}
                  required 
                  placeholder="0" 
                  className="h-16 pl-12 text-2xl font-black rounded-2xl bg-gray-50 border-none" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Catatan / Keterangan</label>
              <Input 
                value={stockNote}
                onChange={(e) => setStockNote(e.target.value)}
                placeholder="Pembelian dari supplier..." 
                className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
              />
            </div>
            <Button type="submit" className="w-full h-14 rounded-xl bg-primary text-primary-foreground font-black shadow-lg shadow-primary/20">
              {addStockMutation.isPending ? <Loader2 className="animate-spin" /> : 'UPDATE STOK'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cn(...inputs: (string | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(' ');
}
