'use client';

import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { createClient } from '@/lib/supabase';
import { Producto } from '@/types';
import { Package, Search, Loader2, X, ArrowLeft, ShoppingCart } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* NAVBAR */}
      <nav className="bg-white/95 backdrop-blur-2xl sticky top-0 z-50 border-b border-slate-200/30 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <Link href="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-70 transition-opacity">
              <div className="bg-blue-600 p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-white shadow-lg shadow-blue-200">
                <Package size={18} className="sm:w-5 sm:h-5"/>
              </div>
              <span className="font-black text-base sm:text-lg lg:text-xl italic tracking-tighter uppercase">
                MOTO<span className="text-blue-600 not-italic">POS</span>
              </span>
            </Link>
          </motion.div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-slate-200/50">
              <ArrowLeft size={18} className="sm:w-5 sm:h-5"/>
            </Link>
            <Link href="/checkout" className="relative p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-blue-200/50">
              <ShoppingCart size={18} className="sm:w-5 sm:h-5"/>
              {carrito.cantidad_items > 0 && (
                <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-[7px] sm:text-[8px] font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">{carrito.cantidad_items}</span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* HEADER */}
      <header className="relative py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-10 left-10 w-64 h-64 bg-blue-400 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-purple-400 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black tracking-tighter italic mb-2 sm:mb-3 leading-[0.95]">
              Catálogo <span className="text-blue-600">Completo</span>
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm lg:text-base max-w-2xl px-0">Explora todos nuestros repuestos originales</p>
          </motion.div>
        </div>
      </header>

      {/* FILTROS Y BÚSQUEDA */}
      <section className="sticky top-12 sm:top-14 z-40 py-4 sm:py-6 px-4 sm:px-6 lg:px-8 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* Búsqueda */}
            <div className="sm:col-span-2 relative">
              <Search size={16} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <input
                type="text"
                placeholder="Buscar repuestos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-2xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
            </div>

            {/* Ordenar */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'nombre' | 'precio' | 'stock')}
              className="px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-2xl text-xs sm:text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all cursor-pointer"
            >
              <option value="nombre">Nombre A-Z</option>
              <option value="precio">Precio ↓</option>
              <option value="stock">Stock ↑</option>
            </select>
          </div>
        </div>
      </section>

      {/* GRID DE PRODUCTOS */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 py-8 sm:py-12 lg:py-20">
        {loading ? (
          <div className="col-span-full text-center py-12 sm:py-20">
            <Loader2 className="animate-spin mx-auto text-blue-600 mb-3 sm:mb-4 w-8 h-8 sm:w-10 sm:h-10"/>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Cargando catálogo...</p>
          </div>
        ) : (
          <>
            <div className="col-span-full mb-2 sm:mb-4 flex items-center justify-between">
              <p className="text-xs sm:text-sm font-black text-slate-600">
                {filteredProductos.length} de {productos.length} productos
              </p>
            </div>

            <AnimatePresence mode="wait">
              {filteredProductos.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="col-span-full grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6"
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
                <div className="col-span-full text-center py-12 sm:py-20 text-slate-400">
                  <Package size={40} className="mx-auto mb-3 sm:mb-4 opacity-20 w-10 h-10 sm:w-[60px] sm:h-[60px]" />
                  <p className="text-sm sm:text-lg font-black">No hay productos</p>
                  <p className="text-xs sm:text-sm mt-1 sm:mt-2">Intenta otro término de búsqueda</p>
                </div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      {/* CARRITO SIDEBAR */}
      <CartSidebar />

      {/* MODAL DE DETALLES */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" 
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
              
              <h2 className="text-3xl font-black text-slate-900 italic uppercase mb-4 tracking-tighter">{selectedProduct.nombre}</h2>
              <p className="text-slate-400 text-sm mb-10 leading-relaxed italic border-l-4 border-slate-100 pl-4">
                "{selectedProduct.descripcion || 'Repuesto de alta calidad para tu motocicleta'}"
              </p>
              
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-300 uppercase">Precio</span>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">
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
