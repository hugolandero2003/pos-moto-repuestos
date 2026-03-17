'use client';
import { useState } from 'react';
import { createClient } from '../../lib/supabase';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Loader2, ArrowRight, ShieldCheck, Package } from 'lucide-react';

export default function AuthPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          alert("Error al registrar: " + error.message);
        } else {
          alert("¡Cuenta creada! Revisa tu email para confirmar.");
          setEmail('');
          setPassword('');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          alert("Error de autenticación: " + error.message);
        } else if (data.session) {
          // Redireccionar al dashboard
          router.push('/dashboard');
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      alert("Error: " + message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] relative overflow-hidden px-4 py-8">
      {/* Elementos decorativos de fondo - Adaptables */}
      <div className="absolute top-[-5%] left-[-5%] w-[60%] h-[40%] bg-blue-100/40 rounded-full blur-[80px] md:blur-[120px] opacity-50 pointer-events-none" />
      <div className="absolute bottom-[-5%] right-[-5%] w-[60%] h-[40%] bg-indigo-100/40 rounded-full blur-[80px] md:blur-[120px] opacity-50 pointer-events-none" />

      <div className="w-full max-w-[440px] relative group">
        {/* Glow efecto sutil alrededor del card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-slate-200 to-blue-100 rounded-[2rem] md:rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
        
        <div className="relative p-6 sm:p-10 bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-slate-200/60 border border-white/40 backdrop-blur-sm">
          
          {/* Header */}
          <div className="text-center mb-8 md:mb-10">
            <div className="bg-slate-900 w-14 h-14 md:w-16 md:h-16 rounded-2xl mx-auto mb-4 md:mb-6 flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform duration-500">
              <Package className="text-white" size={28} />
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter italic">
              KILLA<span className="text-blue-600 not-italic">MOTORS</span>
            </h1>
            <p className="text-slate-400 text-[10px] md:text-xs mt-2 font-black uppercase tracking-[0.2em]">
              {isRegistering ? 'Registro de cuenta' : 'Acceso Administrador'}
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleAuth} className="space-y-4 md:space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="email" 
                placeholder="Tu correo electrónico"
                className="w-full pl-11 pr-5 py-3.5 md:py-4 rounded-xl md:rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-700 text-sm md:text-base"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="password" 
                placeholder="Tu contraseña"
                className="w-full pl-11 pr-5 py-3.5 md:py-4 rounded-xl md:rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-slate-700 text-sm md:text-base"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-sm md:text-base hover:bg-blue-600 transition-all active:scale-[0.97] disabled:opacity-50 shadow-lg flex items-center justify-center gap-3 group/btn"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <span className="uppercase tracking-tight">{isRegistering ? 'Crear mi cuenta' : 'Iniciar Sesión'}</span>
                  <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Selector Registro/Login */}
          <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-slate-100 text-center">
            <button 
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-xs md:text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors"
            >
              {isRegistering ? (
                <span>¿Ya tienes cuenta? <b className="text-slate-900 underline decoration-blue-500/20">Entra aquí</b></span>
              ) : (
                <span>¿No tienes cuenta? <b className="text-slate-900 underline decoration-blue-500/20">Regístrate gratis</b></span>
              )}
            </button>
          </div>

          {/* Footer Seguridad */}
          <div className="mt-8 flex items-center justify-center gap-2 text-[9px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest">
            <ShieldCheck size={14} className="text-slate-200" />
            Sistema de seguridad biométrica y encriptada
          </div>
        </div>
      </div>
    </div>
  );
}