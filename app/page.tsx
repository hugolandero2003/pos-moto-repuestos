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
  
  // ESTADO PARA EL BOTÓN FLOTANTE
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
      console.error('Error cargando productos:', err);
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      {/* NAVBAR */}
      <nav className="bg-white/95 backdrop-blur-2xl sticky top-0 z-50 border-b border-slate-200/30 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <div className="bg-blue-600 p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-white shadow-lg shadow-blue-200">
              <Package size={18} className="sm:w-5 sm:h-5"/>
            </div>
            <span className="font-black text-base sm:text-lg lg:text-xl italic tracking-tighter uppercase text-slate-950">
              MOTO<span className="text-blue-600 not-italic">POS</span>
            </span>
          </motion.div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {/* El botón del carrito en el nav ahora también abre el sidebar */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-blue-200/50"
            >
              <ShoppingCart size={18} className="sm:w-5 sm:h-5"/>
              {carrito.cantidad_items > 0 && (
                <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-[7px] sm:text-[8px] font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">{carrito.cantidad_items}</span>
              )}
            </button>
            
            {/* BOTÓN ADMIN MEJORADO PARA RESPONSIVE */}
            <Link 
              href="/auth" 
              className="group flex items-center gap-1 sm:gap-2 bg-slate-950 text-white px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black transition-all hover:bg-blue-600 active:scale-95 shadow-xl shadow-slate-200"
            >
              <span className="hidden xs:block">ADMIN</span>
              <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform"/>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="relative py-16 sm:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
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
            <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-[8px] sm:text-[9px] lg:text-[10px] font-black mb-3 sm:mb-4 tracking-widest uppercase">Repuestos Originales</span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-7xl font-black tracking-tighter italic mb-4 sm:mb-6 leading-[0.95] sm:leading-[0.9] text-slate-950">
              POTENCIA TU <span className="text-blue-600">MÁQUINA</span>
            </h1>
            <p className="text-slate-600 font-medium max-w-lg mx-auto mb-6 sm:mb-10 lg:mb-12 text-xs sm:text-sm lg:text-base leading-relaxed px-2">
              El inventario más completo. Calidad garantizada para tu motor.
            </p>
          </motion.div>
          
          <div className="relative max-w-2xl mx-auto px-2 sm:px-0">
            <Search className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5"/>
            <input 
              type="text" 
              placeholder="Ej: Kit arrastre, Pistones, LEDs..." 
              className="w-full pl-10 sm:pl-16 pr-4 sm:pr-6 py-4 sm:py-6 bg-white rounded-xl sm:rounded-[2.5rem] shadow-lg sm:shadow-2xl shadow-slate-200/40 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800 placeholder:text-slate-300 text-xs sm:text-base border border-slate-100"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-8 sm:py-12 lg:py-20 pb-20 sm:pb-32">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              <div className="col-span-full text-center py-12 sm:py-20">
                <Loader2 className="animate-spin mx-auto text-blue-600 mb-3 sm:mb-4 w-8 h-8 sm:w-10 sm:h-10"/>
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Sincronizando Stock...</p>
              </div>
            ) : filteredProductos.length > 0 ? (
              filteredProductos.map((producto) => (
                <ProductCard 
                  key={producto.id} 
                  producto={producto} 
                  onViewDetails={() => setSelectedProduct(producto)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 sm:py-20 text-slate-500">
                <p className="text-sm">No hay productos disponibles</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* BOTÓN FLOTANTE DEL CARRITO */}
      <button 
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-slate-950 text-white p-4 sm:p-5 rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-3 border border-slate-800 group"
      >
        <div className="relative">
          <ShoppingCart size={24} className="group-hover:rotate-12 transition-transform"/>
          {carrito.cantidad_items > 0 && (
            <span className="absolute -top-3 -right-3 bg-blue-600 text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg border-2 border-slate-950">
              {carrito.cantidad_items}
            </span>
          )}
        </div>
        <span className="font-black text-[10px] uppercase tracking-widest hidden sm:block">Revisar Pedido</span>
      </button>

      {/* SIDEBAR DEL CARRITO (OVERLAY) */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md h-full bg-white shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                <h2 className="font-black italic uppercase text-xl text-slate-950">Tu <span className="text-blue-600">Pedido</span></h2>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-red-500"
                >
                  <X size={24}/>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                <CartSidebar />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIDEOS PROMOCIONALES */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12 lg:mb-16"
          >
            <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-purple-50 text-purple-700 rounded-full text-[8px] sm:text-[9px] lg:text-[10px] font-black mb-3 sm:mb-4 tracking-widest uppercase">Multimedia</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black tracking-tighter italic mb-3 sm:mb-4 text-slate-950">Videos <span className="text-blue-600">Promocionales</span></h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-xs sm:text-sm lg:text-base px-2">Conoce más sobre nuestros productos y tutoriales de instalación</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {/* Video 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
              viewport={{ once: true }}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-black shadow-lg sm:shadow-xl hover:shadow-2xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-slate-800 to-black flex items-center justify-center relative">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/0G_9_8uL5f4"
                  title="Video Promocional 1"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 sm:p-4 bg-white">
                <h3 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-tight">Repuestos <span className="text-blue-600">Originales</span></h3>
                <p className="text-[10px] sm:text-[11px] text-slate-600 mt-1">Conoce nuestra colección</p>
              </div>
            </motion.div>

            {/* Video 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-black shadow-lg sm:shadow-xl hover:shadow-2xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-slate-800 to-black flex items-center justify-center relative">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/j_NQXAC9IVRw"
                  title="Video Promocional 2"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 sm:p-4 bg-white">
                <h3 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-tight">Tutorial <span className="text-blue-600">Instalación</span></h3>
                <p className="text-[10px] sm:text-[11px] text-slate-600 mt-1">Guía paso a paso</p>
              </div>
            </motion.div>

            {/* Video 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-black shadow-lg sm:shadow-xl hover:shadow-2xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-slate-800 to-black flex items-center justify-center relative">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/E-0m7V5v64Y"
                  title="Video Promocional 3"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 sm:p-4 bg-white">
                <h3 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-tight">Mantenimiento <span className="text-blue-600">Básico</span></h3>
                <p className="text-[10px] sm:text-[11px] text-slate-600 mt-1">Consejos y mantenimiento</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA - CATÁLOGO COMPLETO */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-blue-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-white rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-white rounded-full blur-[80px] sm:blur-[100px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black tracking-tighter italic mb-3 sm:mb-4 text-white px-2">
              ¿Buscas algo específico?
            </h2>
            <p className="text-blue-50 text-xs sm:text-sm lg:text-base mb-6 sm:mb-8 max-w-2xl mx-auto px-2">
              Explora nuestro catálogo completo con miles de repuestos originales
            </p>
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 sm:gap-3 bg-white text-blue-700 px-5 sm:px-8 lg:px-10 py-3 sm:py-4 lg:py-5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm lg:text-base uppercase tracking-widest shadow-lg sm:shadow-2xl shadow-blue-900/30 hover:bg-blue-50 hover:scale-105 active:scale-95 transition-all"
            >
              <Package size={18} className="sm:w-5 sm:h-5 lg:w-6 lg:h-6"/> Ver Catálogo
            </Link>
          </motion.div>
        </div>
      </section>

      {/* MODAL DE DETALLES */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" 
              onClick={() => setSelectedProduct(null)} 
            />
            <motion.div 
              initial={{ y: "100%" }} 
              animate={{ y: 0 }} 
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative bg-white w-full max-w-lg rounded-t-[4rem] md:rounded-[4rem] p-10 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedProduct(null)} 
                className="absolute top-8 right-8 z-10 p-3 bg-slate-100 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <X size={20}/>
              </button>
              
              <div className="aspect-square rounded-[3rem] bg-slate-50 mb-8 overflow-hidden border border-slate-100 flex items-center justify-center">
                {selectedProduct.imagen_url ? (
                  <img 
                    src={selectedProduct.imagen_url} 
                    alt={selectedProduct.nombre}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
                  />
                ) : (
                  <Package className="text-slate-200" size={40}/>
                )}
              </div>
              
              <h2 className="text-3xl font-black text-slate-950 italic uppercase mb-4 tracking-tighter">{selectedProduct.nombre}</h2>
              <p className="text-slate-500 text-sm mb-10 leading-relaxed italic border-l-4 border-slate-100 pl-4 bg-slate-50/50 py-3 rounded-r-lg">
                "{selectedProduct.descripcion || 'Repuesto de alta calidad para tu motocicleta'}"
              </p>
              
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Precio</span>
                  <p className="text-4xl font-black text-slate-950 tracking-tighter">
                    ${Number(selectedProduct.precio_venta).toLocaleString('es-CO')}
                  </p>
                </div>
                <Link
                  href="/checkout"
                  className="flex-1 bg-blue-600 text-white py-5 rounded-[2rem] font-black flex items-center justify-center gap-3 shadow-2xl shadow-blue-200 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-widest"
                >
                  <ShoppingCart size={20}/> Comprar
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
