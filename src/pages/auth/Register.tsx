import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import { toast } from 'sonner'
import { Loader2, ArrowLeft } from 'lucide-react'
import { APP_TAGLINE } from '@/lib/constants'

export default function Register() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !phone || !password) {
      toast.error('Mohon isi semua field')
      return
    }
    if (password.length < 6) {
      toast.error('Password minimal 6 karakter')
      return
    }

    setLoading(true)
    const { error } = await signUp(name, phone, password)
    setLoading(false)

    if (error) {
      toast.error(error.message || 'Pendaftaran gagal')
      return
    }

    toast.success('Pendaftaran berhasil! Silakan login.')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-white flex selection:bg-primary/20 selection:text-foreground">
      {/* Left Side - Image */}
      <div className="hidden lg:flex w-1/2 relative bg-foreground">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
        <img 
          src="/images/auth-bg.png" 
          alt="Premium Workshop" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 mt-auto p-12 text-white">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mb-6">
            <span className="font-display font-bold text-primary-foreground text-2xl">M</span>
          </div>
          <h2 className="font-display font-bold text-4xl mb-4 leading-tight">
            Standar Pelayanan Baru <br/>Untuk Motor Anda.
          </h2>
          <p className="text-gray-300 text-lg max-w-md">{APP_TAGLINE}</p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 md:p-12 relative overflow-y-auto">
        <Link to="/" className="absolute top-8 left-8 sm:top-12 sm:left-12 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-foreground transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali
        </Link>

        <div className="w-full max-w-[400px] space-y-8 my-auto pt-16 lg:pt-0">
          <div className="space-y-3">
            <h1 className="font-display font-bold text-4xl tracking-tight">Daftar Akun</h1>
            <p className="text-gray-500">Bergabunglah untuk mengatur jadwal perbaikan dan perawatan motor Anda.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input
                id="name"
                type="text"
                placeholder="Masukkan nama lengkap"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                className="bg-gray-50/50 border-gray-200 focus:bg-white h-12 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Nomor HP</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value.replace(/\D/g, ''))}
                className="bg-gray-50/50 border-gray-200 focus:bg-white h-12 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="bg-gray-50/50 border-gray-200 focus:bg-white h-12 rounded-xl"
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl text-base shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-medium mt-2" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Memproses...
                </>
              ) : (
                'Buat Akun'
              )}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-gray-500">
              Sudah punya akun?{' '}
              <Link to="/login" className="text-foreground font-semibold hover:text-primary transition-colors">
                Masuk ke Akun
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
