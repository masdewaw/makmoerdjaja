import { useState } from 'react'
import { useAllMechanics, useCreateMechanic } from '@/hooks/useMechanics'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Loader2, UserCog } from 'lucide-react'

export default function MechanicManagement() {
  const { data: mechanics = [], isLoading: loading } = useAllMechanics()
  const { mutateAsync: createMechanic } = useCreateMechanic()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !phone || !password) { toast.error('Lengkapi semua field'); return }
    if (password.length < 6) { toast.error('Password minimal 6 karakter'); return }
    setCreating(true)
    try {
      await createMechanic({ full_name: name, phone, password })
      toast.success(`Mekanik ${name} berhasil ditambahkan`)
      setName(''); setPhone(''); setPassword(''); setOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat mekanik')
    }
    setCreating(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl flex items-center gap-2"><UserCog className="w-6 h-6" /> Mekanik</h1>
          <p className="text-sm text-muted-foreground">Kelola mekanik bengkel</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" />Tambah Mekanik</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Tambah Mekanik Baru</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2"><Label>Nama Lengkap</Label><Input value={name} onChange={e=>setName(e.target.value)} /></div>
              <div className="space-y-2"><Label>Nomor HP</Label><Input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08xxx" /></div>
              <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Min 6 karakter" /></div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating?<><Loader2 className="w-4 h-4 animate-spin mr-2"/>Memproses...</>:'Simpan'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mechanics.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-gray-400 font-medium text-lg">Belum ada mekanik terdaftar</p>
            </div>
          ) : (
            mechanics.map((m) => (
              <div
                key={m.id}
                className="group bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 transition-all duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                    <span className="font-display font-bold text-xl text-gray-400 group-hover:text-primary transition-colors">
                      {m.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary transition-colors leading-tight">
                      {m.full_name}
                    </h3>
                    <p className="text-xs font-bold text-primary uppercase tracking-widest mt-1">
                      Mekanik Utama
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100/50">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">No. Telepon</span>
                    <span className="text-sm font-bold text-gray-700">{m.phone}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100/50">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Bergabung</span>
                    <span className="text-sm font-bold text-gray-700">
                      {new Date(m.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
