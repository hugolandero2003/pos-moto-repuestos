'use client';

import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { createClient } from '@/lib/supabase';
import { Producto } from '@/types';
import { Package, Search, Loader2, X, ArrowRight, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/common/ProductCard';
import CartSidebar from '@/components/common/CartSidebar';
import { carritoAtom } from '@/store/carrito';

export default function HomePage() {
  const [carrito] = useAtom(carritoAtom);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filteredProductos, setFilteredProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  
  const [clienteData, setClienteData] = useState({
    identificacion: '',
    nombre: '',
    telefono: '',
    email: ''
  });
  const [registroLoading, setRegistroLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const supabase = createClient();

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .gt('stock', 0)
        .order('nombre');
      
      if (error) throw error;
      setProductos(data || []);
      setFilteredProductos(data || []);
    } catch (err) {
      console.log('Error cargando productos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegistroCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistroLoading(true);
    try {
      const { error } = await supabase
        .from('clientes')
        .insert([
          {
            identificacion: clienteData.identificacion.trim(),
            nombre: clienteData.nombre.trim(),
            telefono: clienteData.telefono.trim(),
            email: clienteData.email.trim()
          }
        ]);
      
      if (error) throw error;
      alert('¡Perfil registrado con éxito!');
      setClienteData({ identificacion: '', nombre: '', telefono: '', email: '' });
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setRegistroLoading(false);
    }
  };

  useEffect(() => {
    const filtered = productos.filter(p =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProductos(filtered);
  }, [searchTerm, productos]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* NAVBAR */}
      <nav className="bg-blue-950 sticky top-0 z-50 border-b border-blue-900 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 shadow-2xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <div className="bg-blue-600 p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-white shadow-lg shadow-blue-500/30">
              <Package size={18} className="sm:w-5 sm:h-5"/>
            </div>
            <span className="font-black text-base sm:text-lg lg:text-xl italic tracking-tighter uppercase text-white">
              KILLA<span className="text-blue-500 not-italic">MOTORS</span>
            </span>
          </motion.div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-blue-900 text-blue-200 hover:bg-blue-800 transition-all hover:scale-110 active:scale-95 border border-blue-800"
            >
              <ShoppingCart size={18} className="sm:w-5 sm:h-5"/>
              {carrito.cantidad_items > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full">{carrito.cantidad_items}</span>
              )}
            </button>
            
            <Link 
              href="/auth" 
              className="group flex items-center gap-1 sm:gap-2 bg-white text-blue-950 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] font-black transition-all hover:bg-slate-100 active:scale-95 shadow-xl shadow-white/10"
            >
              <span className="hidden xs:block">ADMIN</span>
              <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform"/>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="relative py-16 sm:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-950">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-10 left-10 w-96 h-96 bg-blue-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-slate-800 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block px-4 py-1.5 bg-blue-900 text-blue-300 border border-blue-800 rounded-full text-[10px] font-black mb-6 tracking-widest uppercase">Repuestos Originales</span>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl xl:text-8xl font-black tracking-tighter italic mb-6 leading-none text-white">
              POTENCIA TU <span className="text-blue-500">MÁQUINA</span>
            </h1>
            <p className="text-slate-400 font-medium max-w-lg mx-auto mb-10 text-sm sm:text-base lg:text-lg leading-relaxed">
              El inventario más robusto de Barranquilla. Calidad certificada para el asfalto.
            </p>
          </motion.div>
          
          <div className="relative max-w-2xl mx-auto px-2 sm:px-0">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5"/>
            <input 
              type="text" 
              placeholder="Buscar por nombre o descripción..." 
              className="w-full pl-16 pr-8 py-6 bg-white/5 rounded-2xl sm:rounded-[2.5rem] shadow-2xl outline-none focus:ring-4 focus:ring-blue-500/20 transition-all font-bold text-white placeholder:text-slate-600 text-sm sm:text-base border border-white/10"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-7xl mx-auto px-4 py-12 lg:py-20 flex-1">
        <div className="flex items-center gap-4 mb-10">
          <div className="h-px flex-1 bg-slate-200" />
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Catálogo Disponible</h2>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {loading ? (
              <div className="col-span-full text-center py-20">
                <Loader2 className="animate-spin mx-auto text-blue-600 mb-4 w-10 h-10"/>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sincronizando Stock...</p>
              </div>
            ) : filteredProductos.length > 0 ? (
              filteredProductos.map((producto) => (
                <ProductCard key={producto.id} producto={producto} onViewDetails={() => setSelectedProduct(producto)} />
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-slate-400 uppercase font-black text-xs italic tracking-widest">
                Sin resultados para "{searchTerm}"
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* REGISTRO DE CLIENTE */}
      <section className="py-24 px-4 bg-slate-950">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="bg-slate-900 rounded-[3rem] p-8 sm:p-16 shadow-3xl relative overflow-hidden border border-slate-800">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-3xl rounded-full" />
            
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white mb-4 leading-none">Únete a la <br/> <span className="text-blue-500">Escudería</span></h2>
                <p className="text-slate-400 text-sm lg:text-base mb-8 max-w-md">Registra tus datos para acceder a historial de compras y preventas exclusivas.</p>
              </div>

              <form onSubmit={handleRegistroCliente} className="grid grid-cols-1 gap-4">
                <input type="text" placeholder="Identificación" required className="bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-sm text-white focus:border-blue-500 transition-colors" value={clienteData.identificacion} onChange={(e) => setClienteData({...clienteData, identificacion: e.target.value})} />
                <input type="text" placeholder="Nombre Completo" required className="bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-sm text-white focus:border-blue-500 transition-colors" value={clienteData.nombre} onChange={(e) => setClienteData({...clienteData, nombre: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <input type="tel" placeholder="Teléfono" className="bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-sm text-white focus:border-blue-500 transition-colors" value={clienteData.telefono} onChange={(e) => setClienteData({...clienteData, telefono: e.target.value})} />
                  <input type="email" placeholder="Correo" className="bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-sm text-white focus:border-blue-500 transition-colors" value={clienteData.email} onChange={(e) => setClienteData({...clienteData, email: e.target.value})} />
                </div>
                <button type="submit" disabled={registroLoading} className="bg-blue-600 text-white py-5 rounded-2xl font-black uppercase text-xs hover:bg-white hover:text-blue-950 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-500/10">
                  {registroLoading ? <Loader2 className="animate-spin" size={18}/> : 'Finalizar Registro'}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA CATÁLOGO */}
      <section className="py-24 px-4 bg-blue-950 text-center text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #2563eb 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter mb-4 leading-none text-white">
            ¿Buscas algo <br/> <span className="text-blue-500 underline decoration-white/10">específico?</span>
          </h2>
          <h3 className="text-sm md:text-base font-bold italic uppercase tracking-[0.3em] text-blue-300 mb-12">
            Catálogo • Original • Stock Real
          </h3>
          <Link 
            href="/catalog" 
            className="inline-flex items-center gap-4 bg-white text-blue-950 px-12 py-6 rounded-full font-black uppercase text-sm hover:bg-slate-100 hover:scale-105 transition-all shadow-3xl group"
          >
            <Package size={22} className="group-hover:rotate-12 transition-transform" /> 
            Explorar Inventario
          </Link>
        </div>
      </section>

      {/* FOOTER - DESARROLLADO POR HALM */}
      <footer className="bg-slate-950 py-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
            © {new Date().getFullYear()} KILLA MOTORS • <span className="text-blue-500">Desarrollado por HALM</span>
          </p>
        </div>
      </footer>

      {/* SIDEBAR DEL CARRITO */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCartOpen(false)} className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="relative w-full max-w-md h-full bg-white shadow-3xl flex flex-col border-l border-slate-200">
              <div className="p-8 border-b flex justify-between items-center bg-white sticky top-0">
                <h2 className="font-black italic uppercase text-2xl text-slate-950">Tu <span className="text-blue-600">Orden</span></h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={28}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6"><CartSidebar /></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE DETALLES */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              onClick={() => setSelectedProduct(null)} 
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 z-20 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
                <X size={24} />
              </button>
              
              <div className="w-full md:w-1/2 bg-slate-100 flex items-center justify-center p-4 min-h-[300px]">
                {(selectedProduct as any).imagen_url ? (
                  <img 
                    src={(selectedProduct as any).imagen_url} 
                    alt={selectedProduct.nombre} 
                    className="w-full h-full object-contain max-h-[400px]"
                  />
                ) : (
                  <Package size={100} className="text-slate-300" />
                )}
              </div>

              <div className="p-8 md:p-12 flex-1 flex flex-col">
                <h2 className="text-3xl font-black italic uppercase text-slate-950 mb-4">{selectedProduct.nombre}</h2>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                  {selectedProduct.descripcion || 'Sin descripción disponible.'}
                </p>
                
                <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between mb-8">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Precio</p>
                    <p className="text-3xl font-black text-blue-600">
                      ${((selectedProduct as any).precio || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Stock</p>
                    <p className="text-sm font-bold text-slate-950">{selectedProduct.stock} uds</p>
                  </div>
                </div>

                <button 
                  onClick={() => { setSelectedProduct(null); setIsCartOpen(true); }}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase text-xs hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20"
                >
                  Añadir al Carrito
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
