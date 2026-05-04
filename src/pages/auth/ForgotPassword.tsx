import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { APP_TAGLINE } from '@/lib/constants'

export default function ForgotPassword() {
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

      {/* Right Side - Content */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 md:p-12 relative">
        <Link to="/login" className="absolute top-8 left-8 sm:top-12 sm:left-12 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-foreground transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Login
        </Link>

        <div className="w-full max-w-[440px] space-y-8 text-center sm:text-left">
          <div className="space-y-3">
            <h1 className="font-display font-bold text-4xl tracking-tight">Lupa Password?</h1>
            <p className="text-gray-500">
              Demi keamanan, reset password hanya dapat dilakukan melalui bantuan Admin Bengkel.
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-6 sm:p-8 space-y-6 border border-gray-100">
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Bagaimana cara reset password?</h3>
              <ul className="space-y-4 text-sm text-gray-600">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">1</span>
                  <span>Hubungi Admin melalui WhatsApp dengan menyertakan Nomor HP terdaftar.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">2</span>
                  <span>Admin akan melakukan verifikasi data kepemilikan akun Anda.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">3</span>
                  <span>Setelah terverifikasi, Admin akan memberikan password baru untuk Anda.</span>
                </li>
              </ul>
            </div>

            <Button 
              className="w-full h-14 rounded-xl text-base font-bold bg-[#25D366] hover:bg-[#128C7E] text-white border-none shadow-lg shadow-green-500/20"
              onClick={() => window.open('https://wa.me/6281234567890', '_blank')}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Hubungi Admin via WhatsApp
            </Button>
          </div>

          <p className="text-center text-sm text-gray-400">
            Pastikan Anda menyimpan password baru Anda di tempat yang aman setelah berhasil login kembali.
          </p>
        </div>
      </div>
    </div>
  )
}
