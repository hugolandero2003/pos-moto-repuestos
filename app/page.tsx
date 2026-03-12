'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../lib/supabase';
import { 
  Package, Search, MessageCircle, Eye, 
  Image as ImageIcon, Loader2, X, ArrowRight,
  Maximize2, ShoppingCart, Zap
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function PublicCatalog() {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [imageZoom, setImageZoom] = useState<string | null>(null);
  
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
    window.open(`https://wa.me/573000000000?text=${mensaje}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* NAVBAR MEJORADA */}
      <nav className="bg-white/70 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-200/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200"><Package size={20}/></div>
            <span className="font-black text-xl italic tracking-tighter uppercase">MOTO<span className="text-blue-600 not-italic">POS</span></span>
          </motion.div>
          
          <Link href="/auth" className="group flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black transition-all hover:bg-blue-600 active:scale-95 shadow-xl shadow-slate-200">
            ACCESO ADMIN <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
          </Link>
        </div>
      </nav>

      {/* HERO SECTION INTERACTIVO */}
      <header className="relative py-20 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-10 left-10 w-64 h-64 bg-blue-400 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-purple-400 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black mb-4 tracking-widest uppercase">Repuestos Originales</span>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter italic mb-6 leading-[0.9]">
              POTENCIA TU <span className="text-blue-600">MÁQUINA</span>
            </h1>
            <p className="text-slate-500 font-medium max-w-lg mx-auto mb-12 text-sm md:text-base leading-relaxed">
              El inventario más completo de Barranquilla. Calidad garantizada para tu motor.
            </p>
          </motion.div>
          
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Ej: Kit de arrastre, Pistones, Luces LED..." 
              className="w-full pl-16 pr-6 py-6 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-700 placeholder:text-slate-300 border border-slate-100"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* GRID DE PRODUCTOS CON ANIMACIONES */}
      <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-32">
        <AnimatePresence mode="popLayout">
          {loading ? (
            <div className="col-span-full text-center py-20">
              <Loader2 className="animate-spin mx-auto text-blue-600 mb-4" size={40}/>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sincronizando Stock...</p>
            </div>
          ) : productos.filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase())).map((prod, index) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              key={prod.id} 
              className="group bg-white p-5 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
            >
              <div className="aspect-[4/5] bg-slate-50 rounded-[2.5rem] mb-6 overflow-hidden relative group-hover:shadow-inner">
                {prod.imagen_url ? (
                  <img 
                    src={prod.imagen_url} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 cursor-zoom-in" 
                    onClick={() => setImageZoom(prod.imagen_url)}
                    alt={prod.nombre}
                  />
                ) : (
                  <ImageIcon className="m-auto h-full text-slate-200" size={40}/>
                )}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => setImageZoom(prod.imagen_url)} className="p-3 bg-white/90 backdrop-blur rounded-2xl shadow-xl text-slate-900"><Maximize2 size={16}/></button>
                </div>
              </div>

              <div className="px-2">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-black text-slate-900 truncate uppercase text-sm tracking-tight flex-1">{prod.nombre}</h3>
                  <span className="bg-green-50 text-green-600 text-[8px] font-black px-2 py-1 rounded-lg ml-2 uppercase tracking-tighter">Disponible</span>
                </div>
                <p className="text-blue-600 font-black text-2xl mb-6 tracking-tighter">
                  ${Number(prod.precio_venta).toLocaleString('es-CO')}
                </p>
                
                <div className="flex gap-2">
                  <button onClick={() => setSelectedProduct(prod)} className="p-4 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200 transition-colors"><Eye size={18}/></button>
                  <button 
                    onClick={() => abrirWhatsApp(prod)} 
                    className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] hover:bg-blue-600 shadow-xl shadow-slate-200 flex items-center justify-center gap-2 transition-all uppercase tracking-widest"
                  >
                    <ShoppingCart size={14}/> Comprar
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* VISOR DE IMAGEN (ZOOM) */}
      <AnimatePresence>
        {imageZoom && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-slate-900/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-20"
            onClick={() => setImageZoom(null)}
          >
            <button className="absolute top-10 right-10 text-white/50 hover:text-white transition-colors"><X size={40}/></button>
            <motion.img 
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              src={imageZoom} 
              className="max-w-full max-h-full rounded-3xl shadow-2xl object-contain" 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DETALLES MEJORADO */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" 
              onClick={() => setSelectedProduct(null)} 
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative bg-white w-full max-w-lg rounded-t-[4rem] md:rounded-[4rem] p-10 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-8 right-8 z-10">
                <button onClick={() => setSelectedProduct(null)} className="p-3 bg-slate-100 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"><X size={20}/></button>
              </div>
              
              <div className="aspect-square rounded-[3rem] bg-slate-50 mb-8 overflow-hidden border border-slate-100">
                 {selectedProduct.imagen_url ? <img src={selectedProduct.imagen_url} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" /> : <ImageIcon size={40}/>}
              </div>
              
              <span className="flex items-center gap-1 text-blue-600 font-black text-[9px] uppercase tracking-[0.2em] mb-2"><Zap size={10} fill="currentColor"/> Repuesto Seleccionado</span>
              <h2 className="text-3xl font-black text-slate-900 italic uppercase mb-4 tracking-tighter">{selectedProduct.nombre}</h2>
              <p className="text-slate-400 text-sm mb-10 leading-relaxed italic border-l-4 border-slate-100 pl-4">
                "{selectedProduct.descripcion || 'Este repuesto ha sido verificado bajo estándares de alta calidad para garantizar el rendimiento óptimo de tu motocicleta.'}"
              </p>
              
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-300 uppercase">Precio Final</span>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">${Number(selectedProduct.precio_venta).toLocaleString('es-CO')}</p>
                </div>
                <button 
                  onClick={() => abrirWhatsApp(selectedProduct)} 
                  className="flex-1 bg-green-500 text-white py-5 rounded-[2rem] font-black flex items-center justify-center gap-3 shadow-2xl shadow-green-200 hover:bg-green-600 hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-widest"
                >
                  <MessageCircle size={20}/> Lo quiero
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
