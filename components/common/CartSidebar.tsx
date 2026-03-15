'use client';

import { CartItem } from '@/types';
import { ShoppingCart, X } from 'lucide-react';
import { useAtom } from 'jotai';
import { carritoAtom, limpiarCarritoAtom } from '@/store/carrito';
import CartItemComponent from './CartItem';
import Link from 'next/link';

export default function CartSidebar() {
  const [carrito] = useAtom(carritoAtom);
  const [, limpiarCarrito] = useAtom(limpiarCarritoAtom);

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-lg p-4 sm:p-6 h-fit sticky top-20 sm:top-24 lg:col-span-1">
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
        <ShoppingCart className="text-blue-600 w-4 h-4 sm:w-5 sm:h-5" />
        <h2 className="font-black text-sm sm:text-lg uppercase tracking-tight">Carrito</h2>
        <span className="ml-auto bg-blue-100 text-blue-600 text-[8px] sm:text-xs font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg">
          {carrito.cantidad_items}
        </span>
      </div>

      {carrito.items.length === 0 ? (
        <div className="py-8 sm:py-12 text-center">
          <ShoppingCart className="mx-auto text-slate-200 mb-2 sm:mb-3 w-8 h-8 sm:w-10 sm:h-10" />
          <p className="text-[9px] sm:text-[10px] font-black text-slate-300 uppercase">
            Carrito vacío
          </p>
          <p className="text-[8px] sm:text-[9px] text-slate-400 mt-1 sm:mt-2">
            Agrega productos para continuar
          </p>
        </div>
      ) : (
        <>
          {/* Items */}
          <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6 max-h-80 sm:max-h-96 overflow-y-auto">
            {carrito.items.map((item) => (
              <CartItemComponent key={item.productoId} item={item} />
            ))}
          </div>

          {/* Resumen */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex justify-between text-sm font-bold">
              <span className="text-slate-600">Subtotal:</span>
              <span className="text-slate-900">
                ${carrito.total.toLocaleString('es-CO')}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>Impuesto (IVA):</span>
              <span>${(carrito.total * 0.19).toLocaleString('es-CO')}</span>
            </div>
            <div className="flex justify-between text-base font-black pt-3 border-t border-slate-100">
              <span>Total:</span>
              <span className="text-blue-600">
                ${(carrito.total * 1.19).toLocaleString('es-CO')}
              </span>
            </div>
          </div>

          {/* Botones */}
          <div className="space-y-3 mt-6">
            <Link 
              href="/checkout"
              className="block w-full py-4 bg-blue-600 text-white rounded-xl font-black text-sm hover:bg-blue-700 transition-colors text-center uppercase tracking-tight"
            >
              Proceder al Pago
            </Link>
            <button
              onClick={() => {
                if (confirm('¿Limpiar carrito?')) {
                  limpiarCarrito();
                }
              }}
              className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-red-50 hover:text-red-600 transition-colors uppercase tracking-tight flex items-center justify-center gap-2"
            >
              <X size={14} />
              Vaciar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
