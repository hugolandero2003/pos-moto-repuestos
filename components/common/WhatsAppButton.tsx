'use client';

import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

export default function WhatsAppButton() {
  const [isHovered, setIsHovered] = useState(false);
  const phoneNumber = '573000000000';
  const message = 'Hola MotoPOS, me interesa realizar una compra';

  return (
    <div className="fixed bottom-6 left-6 z-40">
      {/* Tooltip */}
      {isHovered && (
        <div className="absolute bottom-20 left-0 bg-slate-900 text-white px-4 py-2 rounded-2xl whitespace-nowrap text-xs font-bold shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
          Contactarnos por WhatsApp
        </div>
      )}

      {/* Botón */}
      <a
        href={`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex items-center justify-center w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg shadow-green-300 hover:shadow-green-400 hover:scale-110 transition-all active:scale-95 cursor-pointer"
      >
        <MessageCircle size={24} />
      </a>
    </div>
  );
}
