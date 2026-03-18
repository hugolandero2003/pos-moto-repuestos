'use client';

import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

export default function WhatsAppButton() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const phoneNumber = '573156622814'; 
  const message = 'Hola KILLA MOTORS, me interesa realizar una compra';

  // VALIDACIÓN REFORZADA:
  // Detecta /admin, /admin/ventas, /dashboard, etc.
  const isAdminPath = pathname?.includes('admin') || pathname?.includes('dashboard') || pathname?.includes('auth');

  if (isAdminPath) {
    return null; // No renderiza nada en el DOM
  }

  return (
    <div className="fixed bottom-6 left-6 z-40">
      {isHovered && (
        <div className="absolute bottom-20 left-0 bg-slate-900 text-white px-4 py-2 rounded-2xl whitespace-nowrap text-xs font-bold shadow-lg">
          Contactarnos por WhatsApp
        </div>
      )}

      <a
        href={`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex items-center justify-center w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg shadow-green-300 hover:scale-110 transition-all active:scale-95"
      >
        <MessageCircle size={24} />
      </a>
    </div>
  );
}
