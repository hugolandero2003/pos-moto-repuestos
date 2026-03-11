'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../../lib/supabase';
import { 
  Package, LogOut, Trash2, Edit3, X, Search, 
  Eye, Image as ImageIcon, Upload, Loader2, 
  ShoppingCart, Plus, Minus, Send
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [productos, setProductos] = useState<any[]>([]);
  const [carrito, setCarrito] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingProduct, setViewingProduct] = useState<any | null>(null);

  // Formulario
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => { fetchProductos(); }, []);

  const fetchProductos = async () => {
    setLoading(true);
    const { data } = await supabase.from('productos').select('*').order('created_at', { ascending: false });
    if (data) setProductos(data);
    setLoading(false);
  };

  // --- FUNCIÓN PARA CERRAR SESIÓN ---
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert("Error al cerrar sesión: " + error.message);
    } else {
      router.push('/'); // Redirige al login o inicio
    }
  };

  // --- CRUD FUNCTIONS ---
  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;
      setUploading(true);
      const file = e.target.files[0];
      const fileName = `${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from('productos').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
      setImagenUrl(data.publicUrl);
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally { setUploading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { nombre, precio_venta: parseFloat(precio), stock: parseInt(stock), descripcion, imagen_url: imagenUrl };
    if (editingId) {
      await supabase.from('productos').update(payload).eq('id', editingId);
    } else {
      await supabase.from('productos').insert([payload]);
    }
    resetForm();
    fetchProductos();
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar registro?')) {
      await supabase.from('productos').delete().eq('id', id);
      fetchProductos();
    }
  };

  const startEdit = (prod: any) => {
    setEditingId(prod.id);
    setNombre(prod.nombre);
    setPrecio(prod.precio_venta.toString());
    setStock(prod.stock.toString());
    setDescripcion(prod.descripcion || '');
    setImagenUrl(prod.imagen_url || '');
  };

  const resetForm = () => {
    setEditingId(null);
    setNombre(''); setPrecio(''); setStock(''); setDescripcion(''); setImagenUrl('');
  };

  // --- VENTA & WHATSAPP ---
  const agregarAlCarrito = (producto: any) => {
    if (producto.stock <= 0) return alert("Sin stock");
    const existe = carrito.find(item => item.id === producto.id);
    if (existe) {
      setCarrito(carrito.map(item => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
    setIsCartOpen(true);
  };

  const finalizarVenta = async () => {
    const total = carrito.reduce((acc, item) => acc + (item.precio_venta * item.cantidad), 0);
    let msj = `*MOTO POS - RECIBO*%0A%0A`;
    carrito.forEach(i => msj += `• ${i.nombre} (x${i.cantidad})%0A`);
    msj += `%0A*TOTAL: $${total.toLocaleString()}*`;

    for (const item of carrito) {
      await supabase.from('productos').update({ stock: item.stock - item.cantidad }).eq('id', item.id);
    }
    await supabase.from('ventas').insert([{ total, productos_vendidos: carrito }]);
    
    window.open(`https://wa.me/?text=${msj}`, '_blank');
    setCarrito([]);
    setIsCartOpen(false);
    fetchProductos();
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex font-sans text-slate-900">
      
      {/* SIDEBAR PROFESIONAL CON LOGOUT */}
      <aside className="w-20 lg:w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg"><Package size={20}/></div>
          <span className="font-black text-xl tracking-tighter hidden lg:block italic">MOTO<span className="text-blue-500 not-italic">POS</span></span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <div className="flex items-center gap-3 p-3 bg-blue-600/10 text-blue-400 rounded-xl font-bold">
            <Package size={20}/> <span className="hidden lg:block">Inventario</span>
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="w-full flex items-center justify-between p-3 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <div className="flex items-center gap-3 text-slate-400">
              <ShoppingCart size={20}/> <span className="hidden lg:block">Carrito</span>
            </div>
            {carrito.length > 0 && <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full">{carrito.length}</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 w-full text-slate-500 hover:text-red-400 transition-colors group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform"/> 
            <span className="hidden lg:block font-bold">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 lg:p-8 flex flex-col gap-6">
        <header className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl shadow-sm">
          <h1 className="text-2xl font-black italic">MOTO<span className="text-slate-300">POS</span> Administrador</h1>
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input type="text" placeholder="Buscar repuesto..." className="w-full pl-12 pr-6 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20" onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* FORMULARIO CRUD */}
          <section className="xl:col-span-4 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <h2 className="text-sm font-black mb-6 uppercase tracking-[0.2em] text-slate-400">Gestión de Producto</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative h-44 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden group hover:border-blue-400 transition-colors">
                {imagenUrl ? (
                    <div className="relative h-full w-full">
                        <img src={imagenUrl} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white rounded-full text-red-500 shadow-md hover:scale-110 transition-transform"><Trash2 size={16}/></button>
                    </div>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer gap-2">
                    {uploading ? <Loader2 className="animate-spin text-blue-600" /> : <Upload className="text-slate-400" />}
                    <span className="text-[10px] font-black uppercase text-slate-400">Imagen de Galería</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
                  </label>
                )}
              </div>
              <input type="text" value={nombre} onChange={(e)=>setNombre(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold" placeholder="Nombre" required />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" value={precio} onChange={(e)=>setPrecio(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-black text-blue-600" placeholder="$ Precio" required />
                <input type="number" value={stock} onChange={(e)=>setStock(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl font-black" placeholder="Stock" required />
              </div>
              <textarea value={descripcion} onChange={(e)=>setDescripcion(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none h-20 text-sm italic" placeholder="Descripción del repuesto..." />
              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 transition-all shadow-lg active:scale-95">
                {editingId ? 'GUARDAR CAMBIOS' : 'REGISTRAR EN STOCK'}
              </button>
            </form>
          </section>

          {/* TABLA DE PRODUCTOS */}
          <section className="xl:col-span-8 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 border-b border-slate-100 font-black text-[10px] uppercase text-slate-400 tracking-widest">
                <tr><th className="px-8 py-5">Repuesto</th><th className="px-8 py-5 text-center">Stock</th><th className="px-8 py-5 text-right">Acciones</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {productos.filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase())).map((prod) => (
                  <tr key={prod.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
                          {prod.imagen_url ? <img src={prod.imagen_url} className="w-full h-full object-cover" /> : <ImageIcon className="m-auto h-full text-slate-300" />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 leading-tight">{prod.nombre}</p>
                          <p className="text-blue-600 font-black text-sm mt-1">${Number(prod.precio_venta).toLocaleString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4 text-center font-black text-xs">{prod.stock} UND</td>
                    <td className="px-8 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => agregarAlCarrito(prod)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all"><ShoppingCart size={18} /></button>
                        <button onClick={() => setViewingProduct(prod)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-black transition-all"><Eye size={18} /></button>
                        <button onClick={() => startEdit(prod)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-black transition-all"><Edit3 size={18} /></button>
                        <button onClick={() => handleDelete(prod.id)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-red-500 transition-all"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>

      {/* MODAL VISTA PREVIA (OJITO) */}
      {viewingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setViewingProduct(null)} />
          <div className="relative bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setViewingProduct(null)} className="absolute top-5 right-5 z-10 p-2 bg-white/80 rounded-full"><X size={20}/></button>
            <div className="h-64 bg-slate-100">
              {viewingProduct.imagen_url ? <img src={viewingProduct.imagen_url} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center text-slate-200"><ImageIcon size={64}/></div>}
            </div>
            <div className="p-8 text-center">
              <h2 className="text-2xl font-black text-slate-900 mb-2">{viewingProduct.nombre}</h2>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed italic">"{viewingProduct.descripcion || 'Sin descripción'}"</p>
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Precio</p><p className="text-xl font-black text-blue-600">${Number(viewingProduct.precio_venta).toLocaleString()}</p></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock</p><p className="text-xl font-black text-slate-900">{viewingProduct.stock} und.</p></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CARRITO DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <aside className="relative w-full max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
             <div className="p-8 border-b flex justify-between items-center">
               <h2 className="text-xl font-black flex items-center gap-2"><ShoppingCart className="text-blue-600"/> Venta Actual</h2>
               <button onClick={() => setIsCartOpen(false)} className="hover:rotate-90 transition-transform"><X/></button>
             </div>
             <div className="flex-1 overflow-y-auto p-6 space-y-4">
               {carrito.length === 0 ? <p className="text-center text-slate-300 py-20 font-black text-xs uppercase tracking-widest">Carrito vacío</p> : carrito.map(item => (
                 <div key={item.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                   <div><p className="font-bold text-sm">{item.nombre}</p><p className="text-blue-600 font-black text-xs">${item.precio_venta.toLocaleString()}</p></div>
                   <div className="flex items-center gap-3">
                     <button onClick={() => setCarrito(carrito.filter(i => i.id !== item.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
                     <span className="font-black text-sm">x{item.cantidad}</span>
                   </div>
                 </div>
               ))}
             </div>
             {carrito.length > 0 && (
               <div className="p-8 border-t bg-slate-50 rounded-t-[2.5rem]">
                 <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Cobrado</span>
                    <span className="text-3xl font-black">${carrito.reduce((acc, i) => acc + (i.precio_venta * i.cantidad), 0).toLocaleString()}</span>
                 </div>
                 <button onClick={finalizarVenta} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter">
                   <Send size={20}/> Procesar y WhatsApp
                 </button>
               </div>
             )}
          </aside>
        </div>
      )}
    </div>
  );
}