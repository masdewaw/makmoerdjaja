import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, UserCircle, Phone, AtSign, Lock } from 'lucide-react'
import { PasswordInput } from '@/components/ui/password-input'

export default function Profile() {
  const { userProfile, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState(userProfile?.full_name || '')
  const [instagram, setInstagram] = useState(userProfile?.instagram || '')
  const [saving, setSaving] = useState(false)

  // Change Password State
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userProfile) return

    setSaving(true)
    const { error } = await supabase
      .from('users')
      .update({ full_name: fullName, instagram })
      .eq('id', userProfile.id)

    setSaving(false)
    if (error) {
      toast.error('Gagal menyimpan profil')
    } else {
      toast.success('Profil berhasil diperbarui')
      await refreshProfile()
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPassword || !confirmPassword) {
      toast.error('Mohon isi password baru')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi password tidak cocok')
      return
    }

    if (newPassword.length < 6) {
      toast.error('Password minimal 6 karakter')
      return
    }

    setChangingPassword(true)
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    setChangingPassword(false)

    if (error) {
      toast.error(error.message || 'Gagal memperbarui password')
    } else {
      toast.success('Password berhasil diperbarui')
      setNewPassword('')
      setConfirmPassword('')
    }
  }

  return (
    <div className="container max-w-lg mx-auto px-4 py-10 space-y-10 pb-24">
      {/* Header Profile */}
      <div className="flex flex-col items-center pt-4">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center border-[6px] border-white shadow-2xl shadow-black/10 overflow-hidden relative">
            <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/30 transition-colors" />
            <UserCircle className="w-20 h-20 text-gray-900 relative z-10" strokeWidth={1.5} />
          </div>
          <div className="absolute bottom-1 right-1 w-8 h-8 bg-green-500 border-4 border-white rounded-full shadow-lg"></div>
        </div>
        <h1 className="font-display font-black text-3xl text-gray-900 mt-6 tracking-tight">
          {userProfile?.full_name || 'Pelanggan'}
        </h1>
        <p className="text-gray-400 font-bold text-lg mt-1 tracking-wider uppercase">{userProfile?.phone}</p>
      </div>

      <Card className="bg-white border-gray-100 rounded-[2.5rem] shadow-xl shadow-black/[0.03] overflow-hidden">
        <CardContent className="p-8 sm:p-12">
          <h2 className="font-display font-black text-xl text-gray-900 mb-8 border-b border-gray-100 pb-4 uppercase tracking-tighter">Edit Informasi</h2>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-gray-900 font-black text-sm uppercase tracking-widest ml-1">Nama Lengkap</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <UserCircle className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                  className="pl-12 h-14 rounded-2xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-lg font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-gray-900 font-black text-sm uppercase tracking-widest ml-1">Nomor Handphone</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  value={userProfile?.phone || ''}
                  disabled
                  className="pl-12 h-14 rounded-2xl bg-gray-100 border-transparent text-gray-400 text-lg font-medium"
                />
              </div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-tight pl-2">
                * ID Unik - Tidak dapat diubah
              </p>
            </div>

            <div className="space-y-3">
              <Label htmlFor="instagram" className="text-gray-900 font-black text-sm uppercase tracking-widest ml-1">Instagram</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <AtSign className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="instagram"
                  placeholder="@username"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="pl-12 h-14 rounded-2xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-lg font-medium"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black mt-8 shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all bg-black text-white border-none" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin mr-3" />
                  MENYIMPAN...
                </>
              ) : (
                'SIMPAN PERUBAHAN'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-white border-gray-100 rounded-[2.5rem] shadow-xl shadow-black/[0.03] overflow-hidden">
        <CardContent className="p-8 sm:p-12">
          <h2 className="font-display font-black text-xl text-gray-900 mb-8 border-b border-gray-100 pb-4 uppercase tracking-tighter">Keamanan</h2>
          <form onSubmit={handleChangePassword} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="new-password" className="text-gray-900 font-black text-sm uppercase tracking-widest ml-1">Password Baru</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <PasswordInput
                  id="new-password"
                  placeholder="Minimal 6 karakter"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-12 h-14 rounded-2xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-lg font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="confirm-password" className="text-gray-900 font-black text-sm uppercase tracking-widest ml-1">Konfirmasi Password Baru</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <PasswordInput
                  id="confirm-password"
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-12 h-14 rounded-2xl border-gray-200 bg-gray-50 focus-visible:ring-primary/20 text-lg font-medium"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black mt-8 shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all bg-gray-100 text-gray-900 border-none" disabled={changingPassword}>
              {changingPassword ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin mr-3" />
                  MEMPROSES...
                </>
              ) : (
                'UPDATE PASSWORD'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
