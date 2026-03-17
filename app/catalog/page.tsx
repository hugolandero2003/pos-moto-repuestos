'use client';

import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { createClient } from '@/lib/supabase';
import { Producto } from '@/types';
import { Package, Search, Loader2, X, ArrowLeft, ShoppingCart, Filter } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/common/ProductCard';
import CartSidebar from '@/components/common/CartSidebar';
import { carritoAtom } from '@/store/carrito';

export default function CatalogPage() {
  const [carrito] = useAtom(carritoAtom);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filteredProductos, setFilteredProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  const [sortBy, setSortBy] = useState<'nombre' | 'precio' | 'stock'>('nombre');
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
        .order(sortBy === 'nombre' ? 'nombre' : sortBy === 'precio' ? 'precio_venta' : 'stock');
      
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

  useEffect(() => {
    fetchProductos();
  }, [sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* NAVBAR: Azul Cobalto KillaMotors */}
      <nav className="bg-blue-950 sticky top-0 z-50 border-b border-blue-900 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 shadow-2xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
              <div className="bg-blue-600 p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                <Package size={18} className="sm:w-5 sm:h-5"/>
              </div>
              <span className="font-black text-base sm:text-lg lg:text-xl italic tracking-tighter uppercase text-white">
                KILLA<span className="text-blue-500 not-italic">MOTORS</span>
              </span>
            </Link>
          </motion.div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-blue-900 text-blue-200 hover:bg-blue-800 transition-all border border-blue-800 shadow-lg">
              <ArrowLeft size={18} className="sm:w-5 sm:h-5"/>
            </Link>
            <Link href="/checkout" className="relative p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-blue-500/30">
              <ShoppingCart size={18} className="sm:w-5 sm:h-5"/>
              {carrito.cantidad_items > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-blue-600 text-[8px] font-black px-2 py-0.5 rounded-full shadow-lg">{carrito.cantidad_items}</span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* HEADER: Fondo Oscuro Tech */}
      <header className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-950">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-10 left-10 w-96 h-96 bg-blue-600 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-slate-800 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="inline-block px-3 py-1 bg-blue-900/50 text-blue-400 border border-blue-800 rounded-full text-[9px] font-black mb-4 tracking-widest uppercase">Inventario Real</span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tighter italic mb-4 leading-none text-white uppercase">
              Catálogo <span className="text-blue-500">Completo</span>
            </h1>
            <p className="text-slate-400 text-sm lg:text-base max-w-xl">
              Equípate con lo mejor. Todos nuestros productos han sido probados para garantizar el máximo rendimiento en carretera.
            </p>
          </motion.div>
        </div>
      </header>

      {/* FILTROS Y BÚSQUEDA: Estilo Sticky Refinado */}
      <section className="sticky top-16 sm:top-20 z-40 py-5 px-4 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xl shadow-slate-200/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative group">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="¿Qué pieza necesitas hoy?..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 sm:py-4 bg-slate-100 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1 sm:flex-none">
              <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'nombre' | 'precio' | 'stock')}
                className="w-full pl-10 pr-8 py-3 sm:py-4 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-tighter text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all cursor-pointer appearance-none"
              >
                <option value="nombre">Orden A-Z</option>
                <option value="precio">Menor Precio</option>
                <option value="stock">Disponibilidad</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-7xl mx-auto px-4 py-12 lg:py-20">
        {loading ? (
          <div className="text-center py-20">
            <Loader2 className="animate-spin mx-auto text-blue-600 mb-4 w-12 h-12"/>
            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Escaneando Inventario...</p>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  {filteredProductos.length} Resultados encontrados
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {filteredProductos.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8"
                >
                  {filteredProductos.map((producto) => (
                    <ProductCard 
                      key={producto.id} 
                      producto={producto} 
                      onViewDetails={() => setSelectedProduct(producto)}
                    />
                  ))}
                </motion.div>
              ) : (
                <div className="text-center py-24 bg-white rounded-[3rem] border border-dashed border-slate-200">
                  <Package size={48} className="mx-auto mb-4 text-slate-200" />
                  <p className="text-lg font-black italic uppercase text-slate-900 tracking-tighter">No encontramos la pieza</p>
                  <p className="text-xs text-slate-500 mt-2">Prueba con otro nombre o revisa la ortografía.</p>
                </div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      {/* MODAL DE DETALLES (REDISEÑADO) */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-blue-950/80 backdrop-blur-md" 
              onClick={() => setSelectedProduct(null)} 
            />
            <motion.div 
              initial={{ y: "100%" }} 
              animate={{ y: 0 }} 
              exit={{ y: "100%" }}
              className="relative bg-white w-full max-w-xl rounded-t-[3rem] md:rounded-[3rem] p-8 sm:p-12 shadow-3xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedProduct(null)} 
                className="absolute top-6 right-6 z-10 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-colors"
              >
                <X size={24}/>
              </button>
              
              <div className="aspect-video rounded-3xl bg-slate-50 mb-8 overflow-hidden border border-slate-100 flex items-center justify-center">
                {selectedProduct.imagen_url ? (
                  <img 
                    src={selectedProduct.imagen_url} 
                    alt={selectedProduct.nombre}
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <Package className="text-slate-200" size={60}/>
                )}
              </div>
              
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 block">Especificaciones Originales</span>
              <h2 className="text-3xl font-black text-slate-950 italic uppercase mb-4 tracking-tighter leading-none">{selectedProduct.nombre}</h2>
              <p className="text-slate-500 text-sm mb-10 leading-relaxed border-l-4 border-blue-500 pl-4 bg-slate-50 py-4 rounded-r-xl">
                {selectedProduct.descripcion || 'Este repuesto ha sido fabricado bajo los más altos estándares de calidad para asegurar la durabilidad de tu motor.'}
              </p>
              
              <div className="flex items-center justify-between gap-6">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Inversión</span>
                  <p className="text-4xl font-black text-blue-950 tracking-tighter">
                    ${Number(selectedProduct.precio_venta).toLocaleString('es-CO')}
                  </p>
                </div>
                <Link
                  href="/checkout"
                  className="flex-1 bg-blue-600 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-2xl shadow-blue-500/30 hover:bg-blue-950 hover:scale-105 transition-all text-xs uppercase"
                >
                  <ShoppingCart size={18}/> Finalizar Pedido
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <CartSidebar />
    </div>
  );
}
