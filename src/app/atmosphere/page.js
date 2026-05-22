import { MapPin, Calendar, Building2, Target, Phone, Clock } from 'lucide-react';

export default function Atmosphere() {
  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50 dark:bg-[#121212]">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Profil Muka Coffee (UMKM)</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Detail Perusahaan & Sejarah Kami</p>
        
        <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-4 text-black dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Tentang Muka Coffee</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                <strong>Muka Coffee</strong> didirikan pada tahun <strong>2019</strong>. Berawal dari kecintaan terhadap kopi nusantara, Muka Coffee berkembang menjadi salah satu UMKM unggulan yang memadukan teknik seduh modern dengan cita rasa lokal.
              </p>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Dengan motto "Coffee & Tea Sejak 2019", kami menyajikan berbagai macam kopi <em>Manual Brew</em> pilihan, <em>Espresso Based</em> berkualitas, serta hidangan pendamping berupa cemilan khas nusantara seperti cireng dan ubi mozzarela.
              </p>
            </div>
            
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Detail Informasi</h2>
              <ul className="space-y-4 text-gray-600 dark:text-gray-300 text-sm md:text-base">
                <li className="flex gap-3 items-start">
                  <MapPin className="text-black dark:text-white mt-1 shrink-0" size={20} />
                  <span><strong>Lokasi:</strong> Depan toko hj nurdin, Kp Babakan Karawang (Bakara gg Hj Dapet, RT.03/RW.20, Muka, Kec. Cianjur, Kabupaten Cianjur, Jawa Barat 43215</span>
                </li>
                <li className="flex gap-3 items-center">
                  <Clock className="text-black dark:text-white" size={20} />
                  <span><strong>Jam Buka:</strong> Setiap Hari (Tutup pukul 21.00 WIB)</span>
                </li>
                <li className="flex gap-3 items-center">
                  <Phone className="text-black dark:text-white" size={20} />
                  <span><strong>No. Telepon:</strong> 0882-1102-9976</span>
                </li>
                <li className="flex gap-3 items-center">
                  <Calendar className="text-black dark:text-white" size={20} />
                  <span><strong>Tahun Berdiri:</strong> 2019</span>
                </li>
                <li className="flex gap-3 items-center">
                  <Building2 className="text-black dark:text-white" size={20} />
                  <span><strong>Bentuk Usaha:</strong> UMKM (Usaha Mikro Kecil Menengah)</span>
                </li>
                <li className="flex gap-3 items-start">
                  <Target className="text-black dark:text-white mt-1 shrink-0" size={20} />
                  <span><strong>Visi:</strong> Mengangkat derajat kopi lokal agar dapat dinikmati oleh berbagai kalangan masyarakat dengan harga yang terjangkau.</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-playfair)' }}>Galeri Suasana</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                className="h-64 rounded-xl bg-cover bg-center"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800')" }}
              />
              <div 
                className="h-64 rounded-xl bg-cover bg-center"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=800')" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
