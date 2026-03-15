'use client';

import { CartItem } from '@/types';
import { Plus, Minus, X } from 'lucide-react';
import { useAtom } from 'jotai';
import { 
  actualizarCantidadAtom, 
  eliminarDelCarritoAtom 
} from '@/store/carrito';

interface CartItemComponentProps {
  item: CartItem;
}

export default function CartItemComponent({ item }: CartItemComponentProps) {
  const [, actualizarCantidad] = useAtom(actualizarCantidadAtom);
  const [, eliminarDelCarrito] = useAtom(eliminarDelCarritoAtom);

  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
      {item.imagen_url && (
        <img 
          src={item.imagen_url} 
          alt={item.nombre}
          className="w-16 h-16 object-cover rounded-lg"
        />
      )}
      
      <div className="flex-1 min-w-0">
        <h3 className="font-black text-sm text-slate-900 truncate">{item.nombre}</h3>
        <p className="text-xs text-slate-400">
          ${item.precio.toLocaleString('es-CO')} c/u
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => actualizarCantidad(item.productoId, item.cantidad - 1)}
          className="p-1 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors"
          title="Disminuir cantidad"
        >
          <Minus size={16} />
        </button>
        
        <input
          type="number"
          value={item.cantidad}
          onChange={(e) => {
            const val = parseInt(e.target.value) || 1;
            actualizarCantidad(item.productoId, val);
          }}
          className="w-10 text-center text-sm font-black bg-white border border-slate-200 rounded-lg"
          min="1"
        />
        
        <button
          onClick={() => actualizarCantidad(item.productoId, item.cantidad + 1)}
          className="p-1 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors"
          title="Aumentar cantidad"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="text-right">
        <p className="font-black text-blue-600">
          ${item.subtotal.toLocaleString('es-CO')}
        </p>
        <button
          onClick={() => eliminarDelCarrito(item.productoId)}
          className="p-1 text-slate-400 hover:text-red-500 transition-colors mt-1"
          title="Eliminar del carrito"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
