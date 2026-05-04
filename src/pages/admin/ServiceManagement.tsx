import { useState } from 'react'
import { useAllServices, useCreateService, useToggleServiceActive } from '@/hooks/useServices'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Loader2, Wrench } from 'lucide-react'
import { NumberInput } from '@/components/ui/number-input'

export default function ServiceManagement() {
  const { data: services = [], isLoading: loading } = useAllServices()
  const { mutateAsync: createService } = useCreateService()
  const { mutateAsync: toggleServiceActive } = useToggleServiceActive()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [duration, setDuration] = useState('60')
  const [price, setPrice] = useState(0)
  const [saving, setSaving] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) { toast.error('Nama layanan wajib diisi'); return }
    setSaving(true)
    try {
      await createService({ 
        name, 
        description: desc || undefined, 
        estimated_duration_minutes: parseInt(duration) || 60,
        sell_price: price || 0
      })
      toast.success('Layanan ditambahkan')
      setName(''); setDesc(''); setDuration('60'); setPrice(0); setOpen(false)
    } catch { toast.error('Gagal menambah layanan') }
    setSaving(false)
  }

  const handleToggle = async (id: string, active: boolean) => {
    try { await toggleServiceActive({ id, is_active: active }); toast.success('Status diperbarui') } catch { toast.error('Gagal') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl flex items-center gap-2"><Wrench className="w-6 h-6" /> Layanan</h1>
          <p className="text-sm text-muted-foreground">Kelola layanan bengkel</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" />Tambah</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Tambah Layanan</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2"><Label>Nama</Label><Input value={name} onChange={e=>setName(e.target.value)} /></div>
              <div className="space-y-2"><Label>Deskripsi</Label><Textarea value={desc} onChange={e=>setDesc(e.target.value)} /></div>
              <div className="space-y-2"><Label>Estimasi (menit)</Label><Input type="number" value={duration} onChange={e=>setDuration(e.target.value)} /></div>
              <div className="space-y-2">
                <Label>Harga Jasa (Rp)</Label>
                <NumberInput value={price} onChange={setPrice} />
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving?<><Loader2 className="w-4 h-4 animate-spin mr-2"/>Memproses...</>:'Simpan'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((s) => (
            <div
              key={s.id}
              className="group bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                    <Wrench className="w-7 h-7 text-gray-400 group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-primary transition-colors">
                      {s.name}
                    </h3>
                    {s.description && (
                      <p className="text-sm text-gray-400 font-medium mt-0.5 line-clamp-1">
                        {s.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-10 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-50">
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Durasi Estimasi</p>
                    <p className="text-sm font-bold text-gray-700">{s.estimated_duration_minutes} Menit</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Harga Jasa</p>
                    <p className="text-sm font-black text-primary">Rp {s.sell_price?.toLocaleString('id-ID') || 0}</p>
                  </div>
                  <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status</span>
                    <Switch
                      checked={s.is_active}
                      onCheckedChange={(v) => handleToggle(s.id, v)}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
