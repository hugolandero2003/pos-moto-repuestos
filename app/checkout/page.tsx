'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Cliente } from '@/types';
import { ArrowLeft, Loader2, MessageCircle, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import CheckoutForm from '@/components/forms/CheckoutForm';

export default function CheckoutPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      const { data } = await supabase.from('clientes').select('*');
      setClientes(data || []);
    } catch (error) {
      console.error('Error cargando clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Preparando tu orden...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Botón Volver con estilo refinado */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-8 font-bold text-sm transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          VOLVER AL CATÁLOGO
        </Link>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 overflow-hidden border border-slate-100">
          {/* Header del Formulario con el azul cobalto de KillaMotors */}
          <div className="bg-blue-950 p-8 sm:p-10 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <ShieldCheck size={80} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter mb-2 leading-none">
              Finalizar <span className="text-blue-500">Compra</span>
            </h1>
            <p className="text-blue-200/70 text-sm font-medium italic uppercase tracking-wider">
              Verificación de pedido y envío
            </p>
          </div>

          <div className="p-8 sm:p-10">
            <p className="text-slate-500 text-sm mb-8">
              Completa tu información para procesar la venta. Todos nuestros repuestos cuentan con garantía de fábrica.
            </p>

            {/* Formulario de Checkout */}
            <div className="relative">
              <CheckoutForm />
            </div>

            {/* Opción WhatsApp: Estilizada para no romper la estética */}
            <div className="mt-10 pt-8 border-t border-slate-100">
              <div className="flex flex-col gap-4 text-center sm:text-left">
                <div>
                  <p className="text-slate-900 font-black text-sm uppercase italic">¿Necesitas asesoría técnica?</p>
                  <p className="text-slate-500 text-xs">Habla directamente con un experto por WhatsApp.</p>
                </div>
                
                <a 
                  href="https://wa.me/573156622814?text=Hola%20KillaMotors%2C%20necesito%20ayuda%20con%20mi%20pedido"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-5 rounded-2xl font-black uppercase text-xs transition-all active:scale-95 shadow-xl shadow-green-200/50 group"
                >
                  <MessageCircle size={20} className="group-hover:rotate-12 transition-transform" /> 
                  Contactar Asesoría
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer sutil de confianza */}
        <div className="mt-8 flex justify-center gap-6 opacity-40 grayscale">
            <span className="text-[10px] font-black italic uppercase tracking-widest text-slate-900">Pago Seguro</span>
            <span className="text-[10px] font-black italic uppercase tracking-widest text-slate-900">Envío Inmediato</span>
            <span className="text-[10px] font-black italic uppercase tracking-widest text-slate-900">Soporte 24/7</span>
        </div>
      </div>
    </div>
  );
}
