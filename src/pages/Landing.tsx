import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { Shield, Clock, Star, ArrowRight, Wrench, Settings, ChevronRight } from 'lucide-react'

const features = [
  {
    icon: Settings,
    title: 'Modern Tools',
    desc: 'Dilengkapi dengan peralatan diagnostik dan perbaikan tercanggih.',
  },
  {
    icon: Clock,
    title: 'Booking Instan',
    desc: 'Atur jadwal service Anda tanpa antre panjang.',
  },
  {
    icon: Shield,
    title: 'Suku Cadang Asli',
    desc: 'Jaminan 100% suku cadang orisinil bergaransi.',
  },
  {
    icon: Star,
    title: 'Mekanik Ahli',
    desc: 'Ditangani langsung oleh mekanik bersertifikasi.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white selection:bg-primary/20 selection:text-foreground">
      {/* Premium Glass Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50 transition-all duration-300">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center shadow-lg shadow-black/10 group">
              <span className="font-display font-bold text-primary text-xl group-hover:scale-110 transition-transform">M</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-gray-900">{APP_NAME}</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {['Layanan', 'Keunggulan', 'Cara Kerja', 'Tentang Kami'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-widest">
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-gray-900 hover:text-primary transition-colors hidden sm:block uppercase tracking-widest">
              Masuk
            </Link>
            <Link to="/register">
              <Button className="rounded-full px-8 h-11 bg-black text-white hover:bg-gray-900 shadow-xl shadow-black/10 transition-all font-bold text-sm uppercase tracking-wider">
                Daftar
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-white">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] opacity-60" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-[400px] h-[400px] rounded-full bg-primary/10 blur-[100px] opacity-40" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-12 items-center">
            <div className="max-w-2xl space-y-10">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-gray-50 border border-gray-100 shadow-sm group">
                <span className="w-2.5 h-2.5 rounded-full bg-primary group-hover:scale-125 transition-transform" />
                <span className="text-xs font-bold text-gray-900 uppercase tracking-widest">Buka Setiap Hari • 08:00 - 17:00</span>
              </div>
              
              <h1 className="font-display text-5xl md:text-8xl font-black leading-[0.95] tracking-tight text-gray-900 uppercase">
                Performa <br/>
                <span className="text-primary">Maksimal</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-500 font-medium leading-relaxed max-w-lg">
                {APP_TAGLINE}. Rasakan pengalaman service motor premium dengan transparansi penuh dan layanan profesional.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-5 pt-4">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto rounded-full h-16 px-10 text-base font-bold bg-black text-white hover:bg-gray-900 shadow-2xl shadow-black/20 hover:shadow-black/30 transition-all gap-3 group uppercase tracking-widest">
                    Booking Sekarang
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-full h-16 px-10 text-base font-bold border-2 border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-all uppercase tracking-widest text-gray-900">
                    Masuk
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative w-full">
              <div className="absolute inset-0 bg-primary/20 rounded-[3rem] blur-2xl transform rotate-3 scale-95" />
              <div className="relative bg-black rounded-[3rem] p-4 shadow-2xl overflow-hidden group">
                 <img 
                  src="/images/hero-bg.png" 
                  alt="Premium Engine Detail" 
                  className="w-full h-[450px] lg:h-[600px] object-cover rounded-[2.5rem] opacity-90 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                {/* Overlay Badge */}
                <div className="absolute bottom-10 left-10 right-10 flex items-center justify-between">
                   <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/20">
                      <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center">
                        <Star className="w-6 h-6 text-black fill-black" />
                      </div>
                      <div>
                        <p className="text-2xl font-black text-white tracking-tight">4.9/5</p>
                        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Rating Kepuasan</p>
                      </div>
                   </div>
                   <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center animate-spin-slow">
                      <Wrench className="w-8 h-8 text-black" />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="font-display font-bold text-3xl md:text-5xl">Standar Pelayanan Baru</h2>
            <p className="text-lg text-gray-500">Kami membawa standar layanan bengkel resmi ke level yang lebih tinggi dengan sentuhan teknologi.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <div 
                key={i}
                className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/10 transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display font-bold text-xl mb-3">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Steps / How it works */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="bg-foreground rounded-[3rem] p-8 md:p-16 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
            
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8 text-white">
                <h2 className="font-display font-bold text-3xl md:text-5xl leading-tight">
                  Service Motor Tidak Pernah Semudah Ini
                </h2>
                <div className="space-y-6">
                  {[
                    'Daftar akun & pilih layanan service',
                    'Pilih tanggal & mekanik favoritmu',
                    'Datang sesuai jadwal tanpa antre',
                    'Pantau progress langsung dari HP',
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-lg text-gray-300 font-medium">{step}</p>
                    </div>
                  ))}
                </div>
                <Link to="/register" className="inline-block mt-8">
                  <Button size="lg" className="rounded-full h-14 px-8 text-base bg-white text-foreground hover:bg-gray-100 gap-2">
                    Mulai Sekarang
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
              <div className="relative">
                <img 
                  src="/images/auth-bg.png" 
                  alt="Workshop Interior" 
                  className="rounded-3xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white pt-16 pb-8">
        <div className="container mx-auto px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary mx-auto flex items-center justify-center mb-6">
            <span className="font-display font-bold text-primary-foreground text-xl">M</span>
          </div>
          <p className="font-display font-bold text-2xl tracking-tight mb-2">{APP_NAME}</p>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto">Melayani perawatan dan perbaikan motor dengan sepenuh hati sejak 2010.</p>
          <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>© {new Date().getFullYear()} {APP_NAME}. Hak cipta dilindungi.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-primary transition-colors">Kebijakan Privasi</a>
              <a href="#" className="hover:text-primary transition-colors">Syarat & Ketentuan</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
