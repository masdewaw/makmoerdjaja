import { useAllCustomers } from '@/hooks/useCustomers'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, Search } from 'lucide-react'
import { useState } from 'react'

export default function CustomerList() {
  const { data: customers = [], isLoading: loading } = useAllCustomers()
  const [search, setSearch] = useState('')

  const filtered = customers.filter(c =>
    !search || c.full_name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><Users className="w-6 h-6" /> Pelanggan</h1>
        <p className="text-sm text-muted-foreground">Daftar pelanggan terdaftar</p>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Cari nama atau HP..." value={search} onChange={e=>setSearch(e.target.value)} className="pl-9 bg-card" />
      </div>
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i=><Skeleton key={i} className="h-14" />)}</div>
      ) : (
        <Card className="bg-card"><CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>HP</TableHead><TableHead>Instagram</TableHead><TableHead>Terdaftar</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.length===0?(
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Tidak ada pelanggan</TableCell></TableRow>
              ):(filtered.map(c=>(
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.full_name}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell className="text-muted-foreground">{c.instagram||'—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(c.created_at).toLocaleDateString('id-ID')}</TableCell>
                </TableRow>
              )))}
            </TableBody>
          </Table>
        </CardContent></Card>
      )}
    </div>
  )
}
