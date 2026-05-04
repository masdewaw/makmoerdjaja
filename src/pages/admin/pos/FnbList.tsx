import { useState } from 'react';
import { useFnbItems, useCreateFnbItem, useDeleteFnbItem } from '@/hooks/useFnb';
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
import { Search, Plus, Coffee, Trash2, Edit3, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { NumberInput } from '@/components/ui/number-input';

export default function FnbList() {
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // Controlled States for Add Item
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'makanan' | 'minuman' | 'snack'>('minuman');
  const [newPrice, setNewPrice] = useState(0);
  
  const { data: items = [], isLoading } = useFnbItems();
  const createMutation = useCreateFnbItem();
  const deleteMutation = useDeleteFnbItem();

  const filteredItems = items.filter(f => 
    f.name.toLowerCase().includes(search.toLowerCase()) || 
    f.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      name: newName,
      category: newCategory,
      sell_price: newPrice,
      stock: 999, // default unlimit or simple management
      min_stock: 0,
      is_active: true
    };

    try {
      await createMutation.mutateAsync(payload);
      toast.success('Item berhasil ditambahkan');
      setIsAddOpen(false);
      setNewName('');
      setNewCategory('minuman');
      setNewPrice(0);
    } catch (err) {
      console.error(err);
      toast.error('Gagal menambahkan item');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Hapus item ini?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Item berhasil dihapus');
      } catch (err) {
        console.error(err);
        toast.error('Gagal menghapus item');
      }
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-8 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">Menu Food & Beverage</h1>
          <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest flex items-center gap-2">
            <Coffee className="w-4 h-4" /> Daftar Makanan & Minuman Pelanggan
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative group min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Cari menu..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 bg-white border-none rounded-xl shadow-sm font-bold"
            />
          </div>
          
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-xl bg-black text-white font-black gap-2 shadow-lg shadow-black/10">
                <Plus className="w-5 h-5" /> TAMBAH MENU
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-0 overflow-hidden border-none">
              <div className="bg-orange-500 p-8 text-white">
                <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
                  <Coffee className="w-8 h-8" /> Item Menu Baru
                </DialogTitle>
              </div>
              <form onSubmit={handleAdd} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nama Menu</label>
                  <Input 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Kategori</label>
                  <Select 
                    value={newCategory} 
                    onValueChange={(val: string) => setNewCategory(val as 'makanan' | 'minuman' | 'snack')}
                    required
                  >
                    <SelectTrigger className="h-12 rounded-xl bg-gray-50 border-none font-bold">
                      <SelectValue placeholder="Pilih Kategori" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                      <SelectItem value="makanan">Makanan</SelectItem>
                      <SelectItem value="minuman">Minuman</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Harga Jual</label>
                  <NumberInput 
                    value={newPrice}
                    onChange={setNewPrice}
                    required 
                    className="h-12 rounded-xl bg-gray-50 border-none font-bold" 
                  />
                </div>
                <Button type="submit" className="w-full h-14 rounded-xl bg-black text-white font-black" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="animate-spin" /> : 'SIMPAN MENU'}
                </Button>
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
                <TableHead className="h-16 px-8 text-[10px] font-black uppercase tracking-widest">Informasi Menu</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest">Kategori</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest">Harga Jual</TableHead>
                <TableHead className="h-16 text-[10px] font-black uppercase tracking-widest text-right px-8">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id} className="group border-gray-50 hover:bg-gray-50/30 transition-colors">
                  <TableCell className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-white transition-colors border border-transparent group-hover:border-gray-100">
                        <Coffee className={cn("w-6 h-6", item.category === 'makanan' ? 'text-orange-300' : 'text-blue-300')} />
                      </div>
                      <p className="font-black text-gray-900 uppercase tracking-tight">{item.name}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize font-bold h-7 px-3 bg-gray-50 border-gray-200">
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <p className="font-black text-primary">Rp {item.sell_price.toLocaleString('id-ID')}</p>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="rounded-xl hover:bg-gray-100">
                        <Edit3 className="w-4 h-4 text-gray-400" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl hover:bg-red-50 hover:text-red-500"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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

function cn(...inputs: (string | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(' ');
}
