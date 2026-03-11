'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../../lib/supabase';
import { 
  Package, LogOut, Trash2, Edit3, X, Search, 
  Eye, Image as ImageIcon, Upload, Loader2, 
  ShoppingCart, Plus, Minus, Send, Menu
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

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) alert("Error: " + error.message);
    else router.push('/');
  };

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
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Sube al formulario en móvil
  };

  const resetForm = () => {
    setEditingId(null);
    setNombre(''); setPrecio(''); setStock(''); setDescripcion(''); setImagenUrl('');
  };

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
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col lg:flex-row font-sans text-slate-900">
      
      {/* SIDEBAR - Adaptado para móvil (sticky bottom en movil / left en desktop) */}
      <aside className="fixed bottom-0 w-full lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-slate-900 text-white flex lg:flex-col z-40 border-t lg:border-t-0 border-slate-800">
        <div className="hidden lg:flex p-6 items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg"><Package size={20}/></div>
          <span className="font-black text-xl tracking-tighter italic">MOTO<span className="text-blue-500 not-italic">POS</span></span>
        </div>
        
        <nav className="flex flex-1 justify-around lg:justify-start lg:flex-col p-2 lg:p-4 space-y-0 lg:space-y-2">
          <div className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-2 lg:p-3 bg-blue-600/10 text-blue-400 rounded-xl font-bold cursor-pointer">
            <Package size={20}/> <span className="text-[10px] lg:text-base lg:block">Stock</span>
          </div>
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="flex flex-col lg:flex-row items-center justify-center lg:justify-between p-2 lg:p-3 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 relative"
          >
            <div className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3">
              <ShoppingCart size={20}/> <span className="text-[10px] lg:text-base lg:block">Carrito</span>
            </div>
            {carrito.length > 0 && (
              <span className="absolute top-1 right-4 lg:static bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full">
                {carrito.length}
              </span>
            )}
          </button>

          <button 
            onClick={handleLogout}
            className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-2 lg:p-3 text-slate-500 hover:text-red-400 transition-colors group"
          >
            <LogOut size={20}/> 
            <span className="text-[10px] lg:text-base lg:block font-bold">Salir</span>
          </button>
        </nav>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-4 lg:p-8 flex flex-col gap-6 mb-20 lg:mb-0">
        
        {/* Header Responsivo */}
        <header className="flex flex-col gap-4 bg-white p-4 lg:p-6 rounded-2xl lg:rounded-3xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center lg:hidden text-xs font-black uppercase tracking-widest text-slate-400">
             <span>MotoPOS Admin</span>
             <Package size={16} className="text-blue-600"/>
          </div>
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            <h1 className="hidden lg:block text-2xl font-black italic">MOTO<span className="text-slate-300">POS</span> Administrador</h1>
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                placeholder="Buscar repuesto..." 
                className="w-full pl-12 pr-6 py-3 bg-slate-50 rounded-xl lg:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* FORMULARIO CRUD (Apilado en móvil) */}
          <section className="xl:col-span-4 bg-white p-6 lg:p-8 rounded-2xl lg:rounded-[2rem] shadow-sm border border-slate-100 h-fit">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Gestión de Producto</h2>
              {editingId && <button onClick={resetForm} className="text-red-500 text-[10px] font-bold underline">CANCELAR</button>}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative h-40 lg:h-44 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden group">
                {imagenUrl ? (
                    <div className="relative h-full w-full">
                        <img src={imagenUrl} className="w-full h-full object-cover" alt="preview" />
                        <button type="button" onClick={() => setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white rounded-full text-red-500 shadow-md"><Trash2 size={16}/></button>
                    </div>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer gap-2">
                    {uploading ? <Loader2 className="animate-spin text-blue-600" /> : <Upload className="text-slate-400" />}
                    <span className="text-[10px] font-black uppercase text-slate-400">Imagen</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
                  </label>
                )}
              </div>
              
              <input type="text" value={nombre} onChange={(e)=>setNombre(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold text-sm" placeholder="Nombre del Repuesto" required />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 ml-1">PRECIO VENTA</label>
                  <input type="number" value={precio} onChange={(e)=>setPrecio(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl font-black text-blue-600 text-sm" placeholder="$" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 ml-1">STOCK DISP.</label>
                  <input type="number" value={stock} onChange={(e)=>setStock(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl font-black text-sm" placeholder="Cant." required />
                </div>
              </div>

              <textarea value={descripcion} onChange={(e)=>setDescripcion(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl outline-none h-20 text-sm italic" placeholder="Notas adicionales..." />
              
              <button type="submit" className="w-full py-4 lg:py-5 bg-slate-900 text-white rounded-xl lg:rounded-2xl font-black hover:bg-blue-600 transition-all shadow-lg active:scale-95 text-xs lg:text-sm">
                {editingId ? 'ACTUALIZAR DATOS' : 'REGISTRAR PRODUCTO'}
              </button>
            </form>
          </section>

          {/* TABLA / LISTA DE PRODUCTOS */}
          <section className="xl:col-span-8 bg-white rounded-2xl lg:rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            {/* Vista Tabla (Escritorio) */}
            <div className="hidden md:block">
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
            </div>

            {/* Vista Cards (Móvil) */}
            <div className="md:hidden divide-y divide-slate-100">
              {productos.filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase())).map((prod) => (
                <div key={prod.id} className="p-4 flex flex-col gap-4">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 flex-shrink-0 overflow-hidden">
                      {prod.imagen_url ? <img src={prod.imagen_url} className="w-full h-full object-cover" /> : <ImageIcon className="m-auto h-full text-slate-300" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-black text-slate-800 text-sm">{prod.nombre}</p>
                      <p className="text-blue-600 font-black text-lg">${Number(prod.precio_venta).toLocaleString()}</p>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${prod.stock > 5 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        STOCK: {prod.stock} UND
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <button onClick={() => agregarAlCarrito(prod)} className="flex items-center justify-center p-3 bg-blue-600 text-white rounded-xl"><ShoppingCart size={18} /></button>
                    <button onClick={() => setViewingProduct(prod)} className="flex items-center justify-center p-3 bg-slate-100 text-slate-600 rounded-xl"><Eye size={18} /></button>
                    <button onClick={() => startEdit(prod)} className="flex items-center justify-center p-3 bg-slate-100 text-slate-600 rounded-xl"><Edit3 size={18} /></button>
                    <button onClick={() => handleDelete(prod.id)} className="flex items-center justify-center p-3 bg-red-50 text-red-500 rounded-xl"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* MODALES (Responsivos) */}
      {viewingProduct && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setViewingProduct(null)} />
          <div className="relative bg-white w-full max-w-md rounded-t-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl">
            <button onClick={() => setViewingProduct(null)} className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full"><X size={20}/></button>
            <div className="h-64 bg-slate-100">
              {viewingProduct.imagen_url ? <img src={viewingProduct.imagen_url} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center text-slate-200"><ImageIcon size={64}/></div>}
            </div>
            <div className="p-8">
              <h2 className="text-xl font-black text-slate-900 mb-2">{viewingProduct.nombre}</h2>
              <p className="text-slate-500 text-sm mb-6 italic">"{viewingProduct.descripcion || 'Sin descripción'}"</p>
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Precio</p><p className="text-xl font-black text-blue-600">${Number(viewingProduct.precio_venta).toLocaleString()}</p></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock</p><p className="text-xl font-black text-slate-900">{viewingProduct.stock} und.</p></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CARRITO DRAWER (Ocupa más espacio en móvil) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <aside className="relative w-full max-w-[90%] sm:max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right">
             <div className="p-6 border-b flex justify-between items-center bg-slate-50 lg:bg-white">
               <h2 className="text-lg font-black flex items-center gap-2"><ShoppingCart className="text-blue-600" size={20}/> Venta Actual</h2>
               <button onClick={() => setIsCartOpen(false)} className="p-2 bg-white rounded-lg shadow-sm"><X size={20}/></button>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-3">
               {carrito.length === 0 ? (
                 <div className="text-center py-20">
                   <ShoppingCart size={40} className="mx-auto text-slate-200 mb-4"/>
                   <p className="text-slate-400 font-black text-[10px] uppercase">El carrito está vacío</p>
                 </div>
               ) : carrito.map(item => (
                 <div key={item.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                   <div className="max-w-[60%]"><p className="font-bold text-xs truncate">{item.nombre}</p><p className="text-blue-600 font-black text-[10px]">${item.precio_venta.toLocaleString()}</p></div>
                   <div className="flex items-center gap-2">
                     <button onClick={() => setCarrito(carrito.filter(i => i.id !== item.id))} className="text-red-400 p-1"><Trash2 size={14}/></button>
                     <span className="font-black text-xs bg-white px-2 py-1 rounded-lg border border-slate-200">x{item.cantidad}</span>
                   </div>
                 </div>
               ))}
             </div>
             {carrito.length > 0 && (
               <div className="p-6 border-t bg-slate-50 lg:bg-white rounded-t-[2rem] lg:rounded-none">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</span>
                    <span className="text-2xl font-black">${carrito.reduce((acc, i) => acc + (i.precio_venta * i.cantidad), 0).toLocaleString()}</span>
                 </div>
                 <button onClick={finalizarVenta} className="w-full py-4 bg-blue-600 text-white rounded-xl font-black shadow-lg flex items-center justify-center gap-2 text-xs uppercase tracking-widest">
                   <Send size={18}/> Enviar Pedido
                 </button>
               </div>
             )}
          </aside>
        </div>
      )}
    </div>
  );
}