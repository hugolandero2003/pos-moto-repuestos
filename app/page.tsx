'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../lib/supabase';
import { 
  Package, Search, MessageCircle, Eye, 
  Image as ImageIcon, Loader2, X, ArrowRight 
} from 'lucide-react';
import Link from 'next/link';

export default function PublicCatalog() {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  
  const supabase = createClient();

  useEffect(() => { fetchProductos(); }, []);

  const fetchProductos = async () => {
    setLoading(true);
    const { data } = await supabase.from('productos').select('*').gt('stock', 0);
    if (data) setProductos(data);
    setLoading(false);
  };

  const abrirWhatsApp = (producto: any) => {
    const mensaje = `Hola! Me interesa este repuesto: *${producto.nombre}* - Precio: $${Number(producto.precio_venta).toLocaleString()}`;
    window.open(`https://wa.me/573000000000?text=${mensaje}`, '_blank'); // Pon tu número aquí
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* NAVBAR PÚBLICA */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white"><Package size={20}/></div>
            <span className="font-black text-xl italic tracking-tighter">MOTO<span className="text-blue-600 not-italic">POS</span></span>
          </div>
          
          {/* BOTÓN AL LOGIN - Solo para ti */}
          <Link href="/auth" className="group flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:bg-blue-600 active:scale-95 shadow-lg shadow-slate-200">
            ADMIN <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
          </Link>
        </div>
      </nav>

      <header className="py-16 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter italic mb-4">ENCUENTRA TU <span className="text-blue-600">REPUESTO</span></h1>
        <p className="text-slate-400 font-medium max-w-lg mx-auto mb-10 text-sm md:text-base">Catálogo actualizado en tiempo real para tu motocicleta.</p>
        
        <div className="relative max-w-2xl mx-auto group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nombre de repuesto..." 
            className="w-full pl-14 pr-6 py-5 bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all font-bold text-slate-700"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-20">
        {loading ? (
          <div className="col-span-full text-center py-20"><Loader2 className="animate-spin mx-auto text-blue-600" size={40}/></div>
        ) : productos.filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase())).map(prod => (
          <div key={prod.id} className="bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
            <div className="aspect-square bg-slate-50 rounded-[2rem] mb-4 overflow-hidden relative">
              {prod.imagen_url ? <img src={prod.imagen_url} className="w-full h-full object-cover" /> : <ImageIcon className="m-auto h-full text-slate-200" size={40}/>}
            </div>
            <h3 className="font-black text-slate-800 px-2 truncate uppercase text-sm tracking-tighter">{prod.nombre}</h3>
            <p className="text-blue-600 font-black text-xl px-2 mb-4">${Number(prod.precio_venta).toLocaleString()}</p>
            <div className="flex gap-2">
              <button onClick={() => setSelectedProduct(prod)} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl font-black text-[10px] hover:bg-slate-100 transition-colors">DETALLES</button>
              <button onClick={() => abrirWhatsApp(prod)} className="flex-1 py-4 bg-green-500 text-white rounded-2xl font-black text-[10px] hover:bg-green-600 shadow-lg shadow-green-100 flex items-center justify-center gap-1 transition-all">
                <MessageCircle size={14}/> WHATSAPP
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* MODAL DETALLES */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setSelectedProduct(null)} />
          <div className="relative bg-white w-full max-w-md rounded-t-[3rem] md:rounded-[3rem] p-8 shadow-2xl">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 p-2 bg-slate-50 rounded-full"><X size={20}/></button>
            <div className="aspect-video rounded-[2rem] bg-slate-50 mb-6 overflow-hidden">
               {selectedProduct.imagen_url ? <img src={selectedProduct.imagen_url} className="w-full h-full object-cover" /> : <ImageIcon size={40}/>}
            </div>
            <h2 className="text-2xl font-black text-slate-900 italic uppercase mb-2">{selectedProduct.nombre}</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed italic">"{selectedProduct.descripcion || 'Repuesto de alta calidad disponible para entrega inmediata.'}"</p>
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <p className="text-3xl font-black text-blue-600">${Number(selectedProduct.precio_venta).toLocaleString()}</p>
              <button onClick={() => abrirWhatsApp(selectedProduct)} className="bg-green-500 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-green-200 hover:scale-105 transition-transform text-xs uppercase">
                <MessageCircle size={18}/> Preguntar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
