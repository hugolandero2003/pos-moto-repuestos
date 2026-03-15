'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Cliente } from '@/types';
import { ArrowLeft, Loader2, MessageCircle } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft size={20} />
          Volver al catálogo
        </Link>

        <div className="bg-white rounded-3xl shadow-lg p-8 border border-slate-100">
          <h1 className="text-3xl font-black text-slate-900 mb-2 italic tracking-tighter">Finalizar Compra</h1>
          <p className="text-slate-500 mb-8">Completa tu información para procesar la venta</p>

          <CheckoutForm clientes={clientes} />

          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-slate-500 text-sm mb-4">¿Prefieres contactarnos por WhatsApp?</p>
            <a 
              href="https://wa.me/573000000000?text=Hola%20MotoPOS%2C%20me%20interesa%20realizar%20una%20compra"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-4 rounded-2xl font-black transition-all active:scale-95 shadow-lg shadow-green-200"
            >
              <MessageCircle size={20} /> Contactar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
