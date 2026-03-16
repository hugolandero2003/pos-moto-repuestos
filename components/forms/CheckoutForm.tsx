'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAtom } from 'jotai';
import { carritoAtom, limpiarCarritoAtom } from '@/store/carrito';

export default function CheckoutForm() {
  const [carrito] = useAtom(carritoAtom);
  const [, limpiarCarrito] = useAtom(limpiarCarritoAtom);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = Number(carrito.total || 0);
  const impuesto = subtotal * 0.19;
  const totalFinal = subtotal + impuesto;

  const handleFinalizarCompra = () => {
    if (!carrito.items || carrito.items.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    setIsSubmitting(true);

    try {
      const productosTexto = carrito.items
        .map(i => `- ${i.nombre} x${i.cantidad} ($${Number(i.subtotal || 0).toLocaleString('es-CO')})`)
        .join('%0A');

      const mensaje = `Hola *MotoPOS*, quiero realizar un pedido:%0A%0A` +
        `*Productos:*%0A${productosTexto}%0A%0A` +
        `*Total a Pagar:* $${totalFinal.toLocaleString('es-CO')}`;

      const waNumber = '573156622814';
      window.open(`https://wa.me/${waNumber}?text=${mensaje}`, '_blank');

      limpiarCarrito();
      toast.success('Pedido enviado a WhatsApp');
    } catch (err) {
      toast.error('No se pudo abrir WhatsApp');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <h3 className="font-black text-xs uppercase tracking-widest text-slate-400 mb-6 px-2">
          Resumen de Pedido
        </h3>
        
        <div className="space-y-4 px-2">
          {carrito.items?.map((item, index) => (
            <div key={item.nombre || index} className="flex justify-between items-center text-sm">
              <span className="font-bold text-slate-700">
                {item.nombre} 
                <span className="text-blue-600 ml-2">x{item.cantidad}</span>
              </span>
              <span className="font-black text-slate-900">
                ${Number(item.subtotal || 0).toLocaleString('es-CO')}
              </span>
            </div>
          ))}

          <div className="pt-6 border-t border-dashed border-slate-200 space-y-3">
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-tight">
              <span>Subtotal (Neto)</span>
              <span>${subtotal.toLocaleString('es-CO')}</span>
            </div>
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-tight">
              <span>IVA Estimado (19%)</span>
              <span>${impuesto.toLocaleString('es-CO')}</span>
            </div>
            <div className="flex justify-between items-end pt-2">
              <span className="font-black text-xs uppercase text-slate-900">Total Final</span>
              <span className="text-2xl font-black text-blue-600 leading-none">
                ${totalFinal.toLocaleString('es-CO')}
              </span>
            </div>
          </div>
        </div>

        {/* Único botón de acción dentro de la tarjeta para mejor enfoque */}
        <button
          onClick={handleFinalizarCompra}
          disabled={isSubmitting || !carrito.items || carrito.items.length === 0}
          className="w-full mt-8 py-4 bg-green-500 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-green-600 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg shadow-green-100"
        >
          <MessageCircle size={20} />
          {isSubmitting ? 'Procesando...' : 'Finalizar Compra'}
        </button>
      </div>

      <p className="text-[9px] text-center text-slate-300 font-bold uppercase tracking-tighter">
        MotoPOS © 2026 • Barranquilla, Colombia
      </p>
    </div>
  );
}
