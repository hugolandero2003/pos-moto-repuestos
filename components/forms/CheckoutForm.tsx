'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, CheckoutFormData } from '@/lib/validations/schemas';
import { Cliente } from '@/types';
import { Mail, Phone, User, MapPin, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAtom } from 'jotai';
import { carritoAtom, limpiarCarritoAtom } from '@/store/carrito';

interface CheckoutFormProps {
  clientes: Cliente[];
}

export default function CheckoutForm({ clientes }: CheckoutFormProps) {
  // no DB operations here: finalizamos la compra vía WhatsApp
  const [carrito] = useAtom(carritoAtom);
  const [, limpiarCarrito] = useAtom(limpiarCarritoAtom);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clienteNuevo, setClienteNuevo] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      metodo_pago: 'efectivo',
      descuento: 0,
    },
  });

  const metodo_pago = watch('metodo_pago');
  const descuento = watch('descuento') || 0;

  const subtotal = carrito.total;
  const impuesto = subtotal * 0.19;
  const totalConDescuento = subtotal - descuento;
  const totalFinal = totalConDescuento + impuesto;

  const onSubmit = (data: CheckoutFormData) => {
    if (carrito.items.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    setIsSubmitting(true);

    try {
      // Determinar cliente seleccionado o nuevo
      const clienteSeleccionado = !clienteNuevo && data.cliente_id
        ? clientes.find((c) => String(c.id) === String(data.cliente_id))
        : null;

      const clienteNombre = clienteNuevo ? data.cliente_nuevo?.nombre : clienteSeleccionado?.nombre;
      const clienteTelefono = clienteNuevo ? data.cliente_nuevo?.telefono : clienteSeleccionado?.telefono;

      // Preparar texto de la venta
      const productosTexto = carrito.items.map(i => `- ${i.nombre} x${i.cantidad} \n  Subtotal: $${i.subtotal.toLocaleString('es-CO')}`).join('\n');

      const mensaje = `Hola, quiero realizar una compra desde MotoPOS.%0A%0ACliente: ${clienteNombre || 'Sin cliente'}%0ATeléfono: ${clienteTelefono || ''}%0A%0AProductos:%0A${encodeURIComponent(productosTexto)}%0A%0ASubtotal: $${subtotal.toLocaleString('es-CO')}%0AImpuesto (19%): $${impuesto.toLocaleString('es-CO')}%0ADescuento: $${(descuento || 0).toLocaleString('es-CO')}%0ATotal: $${totalFinal.toLocaleString('es-CO')}%0A%0ANotas: ${encodeURIComponent(data.notas || '')}`;

      const waNumber = '573000000000';
      const url = `https://wa.me/${waNumber}?text=${mensaje}`;

      // Abrir WhatsApp en nueva pestaña
      window.open(url, '_blank');

      // Limpiar y notificar
      limpiarCarrito();
      reset();
      toast.success('Se abrió WhatsApp para completar la compra');
    } catch (err) {
      toast.error('No fue posible abrir WhatsApp');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Cliente */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100">
        <h3 className="font-black text-sm uppercase tracking-wide mb-4">Cliente</h3>
        
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">
              Tipo de Cliente
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setClienteNuevo(false)}
                className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${
                  !clienteNuevo
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Existente
              </button>
              <button
                type="button"
                onClick={() => setClienteNuevo(true)}
                className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${
                  clienteNuevo
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Nuevo Cliente
              </button>
            </div>
          </div>

          {!clienteNuevo ? (
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">
                Seleccionar Cliente
              </label>
              <select
                {...register('cliente_id')}
                className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none"
              >
                <option value="">Sin cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombre} - {cliente.telefono}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">
                  Nombre
                </label>
                <input
                  {...register('cliente_nuevo.nombre')}
                  placeholder="Nombre completo"
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none"
                />
                {errors.cliente_nuevo?.nombre && (
                  <p className="text-[10px] text-red-500 mt-1 font-bold">
                    {errors.cliente_nuevo.nombre.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">
                  Email
                </label>
                <input
                  {...register('cliente_nuevo.email')}
                  type="email"
                  placeholder="email@example.com"
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none"
                />
                {errors.cliente_nuevo?.email && (
                  <p className="text-[10px] text-red-500 mt-1 font-bold">
                    {errors.cliente_nuevo.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">
                  Teléfono
                </label>
                <input
                  {...register('cliente_nuevo.telefono')}
                  placeholder="+57 300 000 0000"
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none"
                />
                {errors.cliente_nuevo?.telefono && (
                  <p className="text-[10px] text-red-500 mt-1 font-bold">
                    {errors.cliente_nuevo.telefono.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Método de Pago */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100">
        <h3 className="font-black text-sm uppercase tracking-wide mb-4">Método de Pago</h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { value: 'efectivo', label: 'Efectivo', icon: '💵' },
            { value: 'tarjeta', label: 'Tarjeta', icon: '💳' },
            { value: 'transferencia', label: 'Transferencia', icon: '🏦' },
            { value: 'otro', label: 'Otro', icon: '📌' },
          ].map((option) => (
            <label
              key={option.value}
              className={`p-3 rounded-xl border-2 cursor-pointer transition-all text-center ${
                metodo_pago === option.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              <input
                type="radio"
                value={option.value}
                {...register('metodo_pago')}
                className="hidden"
              />
              <div className="text-xl mb-1">{option.icon}</div>
              <span className="text-[10px] font-black uppercase block">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Descuento */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100">
        <label className="block text-[10px] font-black text-slate-400 uppercase mb-3">
          Descuento (opcional)
        </label>
        <input
          type="number"
          {...register('descuento', { valueAsNumber: true })}
          placeholder="0"
          min="0"
          className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none"
        />
      </div>

      {/* Resumen */}
      <div className="bg-gradient-to-br from-blue-50 to-slate-50 p-6 rounded-2xl border border-blue-200">
        <h3 className="font-black text-sm uppercase tracking-wide mb-4">Resumen</h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Subtotal:</span>
            <span className="font-bold">${subtotal.toLocaleString('es-CO')}</span>
          </div>
          {descuento > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Descuento:</span>
              <span className="font-bold">-${descuento.toLocaleString('es-CO')}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-600">Impuesto (19%):</span>
            <span className="font-bold">${impuesto.toLocaleString('es-CO')}</span>
          </div>
          <div className="border-t border-blue-200 pt-2 flex justify-between text-base font-black">
            <span>Total:</span>
            <span className="text-blue-600">${totalFinal.toLocaleString('es-CO')}</span>
          </div>
        </div>
      </div>

      {/* Notas */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100">
        <label className="block text-[10px] font-black text-slate-400 uppercase mb-3">
          Notas (opcional)
        </label>
        <textarea
          {...register('notas')}
          placeholder="Observaciones de la venta..."
          rows={3}
          className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none resize-none"
        />
      </div>

      {/* Botón Submit - Finalizar por WhatsApp */}
      <button
        type="submit"
        disabled={isSubmitting || carrito.items.length === 0}
        className="w-full py-4 bg-green-500 text-white rounded-xl font-black uppercase tracking-wide hover:bg-green-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-green-200"
      >
        <MessageCircle size={20} />
        {isSubmitting ? 'Abriendo WhatsApp...' : 'Finalizar Compra por WhatsApp'}
      </button>
    </form>
  );
}
