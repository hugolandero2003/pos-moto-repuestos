'use client';

import { Producto } from '@/types';
import { CartItem } from '@/types';
import { ShoppingCart, Plus, Minus, X } from 'lucide-react';
import { useState } from 'react';
import { useAtom } from 'jotai';
import { agregarAlCarritoAtom } from '@/store/carrito';

interface ProductCardProps {
  producto: Producto;
  onViewDetails?: (producto: Producto) => void;
}

export default function ProductCard({ producto, onViewDetails }: ProductCardProps) {
  const [cantidad, setCantidad] = useState(1);
  const [imagenExpandida, setImagenExpandida] = useState(false);
  const [, agregarAlCarrito] = useAtom(agregarAlCarritoAtom);

  const handleAgregarAlCarrito = () => {
    const cartItem: CartItem = {
      productoId: producto.id,
      nombre: producto.nombre,
      precio: producto.precio_venta,
      cantidad,
      imagen_url: producto.imagen_url,
      subtotal: producto.precio_venta * cantidad,
    };
    agregarAlCarrito(cartItem);
    setCantidad(1);
  };

  const disponible = producto.stock > 0;

  return (
    <div className="group bg-white p-3 sm:p-4 lg:p-5 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 sm:hover:-translate-y-2 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Imagen */}
      <div 
        onClick={() => setImagenExpandida(true)}
        className="aspect-[4/5] bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl sm:rounded-2xl mb-3 sm:mb-4 overflow-hidden relative group-hover:shadow-lg transition-all cursor-pointer"
      >
        {producto.imagen_url ? (
          <img 
            src={producto.imagen_url} 
            alt={producto.nombre}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ShoppingCart size={32} className="sm:w-10 sm:h-10"/>
          </div>
        )}
        
        {!disponible && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center">
            <p className="text-white font-black">Agotado</p>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="font-black text-slate-900 text-xs sm:text-sm uppercase tracking-tight line-clamp-2 flex-1">
            {producto.nombre}
          </h3>
          <span className={`text-[7px] sm:text-[8px] font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg whitespace-nowrap ${
            disponible 
              ? 'bg-green-50 text-green-600' 
              : 'bg-red-50 text-red-600'
          }`}>
            {disponible ? `${producto.stock} disp.` : 'Agotado'}
          </span>
        </div>

        {producto.descripcion && (
          <p className="text-[9px] sm:text-[11px] text-slate-400 mb-2 sm:mb-3 line-clamp-2">
            {producto.descripcion}
          </p>
        )}

        <p className="text-blue-600 font-black text-base sm:text-lg lg:text-xl mb-2 sm:mb-4 mt-auto">
          ${producto.precio_venta.toLocaleString('es-CO')}
        </p>

        {/* Cantidad */}
        {disponible && (
          <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3 bg-slate-50 rounded-lg sm:rounded-xl p-1.5 sm:p-2">
            <button
              onClick={() => setCantidad(Math.max(1, cantidad - 1))}
              className="p-0.5 sm:p-1 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <Minus size={12} className="sm:w-[14px] sm:h-[14px]"/>
            </button>
            <input
              type="number"
              value={cantidad}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1;
                setCantidad(Math.min(val, producto.stock));
              }}
              className="flex-1 text-center text-xs sm:text-sm font-black bg-transparent outline-none"
              min="1"
              max={producto.stock}
            />
            <button
              onClick={() => setCantidad(Math.min(cantidad + 1, producto.stock))}
              className="p-0.5 sm:p-1 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <Plus size={12} className="sm:w-[14px] sm:h-[14px]"/>
            </button>
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-1.5 sm:gap-2">
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(producto)}
              className="flex-1 py-2 sm:py-3 bg-slate-100 text-slate-600 rounded-lg sm:rounded-xl font-black text-[8px] sm:text-[10px] hover:bg-slate-200 transition-colors uppercase tracking-tight"
            >
              Ver
            </button>
          )}
          <button
            onClick={handleAgregarAlCarrito}
            disabled={!disponible}
            className={`flex-1 py-2 sm:py-3 rounded-lg sm:rounded-xl font-black text-[8px] sm:text-[10px] flex items-center justify-center gap-1 sm:gap-2 transition-all uppercase tracking-tight ${
              disponible
                ? 'bg-slate-900 text-white hover:bg-blue-600 active:scale-95 shadow-lg shadow-slate-200'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ShoppingCart size={10} className="sm:w-3 sm:h-3"/>
            {disponible ? 'Agregar' : 'No disp.'}
          </button>
        </div>
      </div>

      {/* MODAL IMAGEN EXPANDIDA */}
      {imagenExpandida && producto.imagen_url && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
          onClick={() => setImagenExpandida(false)}
        >
          <div 
            className="relative max-w-2xl max-h-[90vh] animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={producto.imagen_url} 
              alt={producto.nombre}
              className="w-full h-full object-contain rounded-2xl shadow-2xl"
            />
            <button
              onClick={() => setImagenExpandida(false)}
              className="absolute -top-12 right-0 p-2 text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={28} />
            </button>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/80 to-transparent p-6 rounded-b-2xl">
              <h3 className="text-white font-black text-xl">{producto.nombre}</h3>
              <p className="text-slate-200 text-sm mt-1">Haz clic fuera para cerrar</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
