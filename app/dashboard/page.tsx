'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../../lib/supabase';
import { 
  Package, LogOut, Trash2, Edit3, Search, 
  Eye, Image as ImageIcon, Upload, Loader2, 
  TrendingUp, DollarSign, BarChart3,
  Box, AlertTriangle, FileText, Table as TableIcon, X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'stock' | 'ventas'>('stock');
  const [productos, setProductos] = useState<any[]>([]);
  const [ventas, setVentas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingProduct, setViewingProduct] = useState<any | null>(null);
  const [activeKpiDetail, setActiveKpiDetail] = useState<{title: string, data: any[]} | null>(null);

  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => { 
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: pData } = await supabase.from('productos').select('*').order('nombre');
    const { data: vData } = await supabase.from('ventas').select('*').order('created_at', { ascending: false });
    if (pData) setProductos(pData);
    if (vData) setVentas(vData);
    setLoading(false);
  };

  // --- CÁLCULOS KPI CORREGIDOS (VALORES REALES) ---
  const ingresoTotal = ventas.reduce((acc, v) => {
    const monto = typeof v.total === 'string' ? parseFloat(v.total.replace(/[^0-9.-]+/g,"")) : (v.total || 0);
    return acc + monto;
  }, 0);

  const valorInventario = productos.reduce((acc, p) => {
    const pPrecio = parseFloat(p.precio_venta) || 0;
    const pStock = parseInt(p.stock) || 0;
    return acc + (pPrecio * pStock);
  }, 0);

  const ticketPromedio = ventas.length > 0 ? ingresoTotal / ventas.length : 0;
  const bajoStockList = productos.filter(p => (parseInt(p.stock) || 0) <= 3);

  const conteoMap: Record<string, number> = {};
  ventas.forEach(v => {
    v.productos_vendidos?.forEach((p: any) => {
      conteoMap[p.nombre] = (conteoMap[p.nombre] || 0) + p.cantidad;
    });
  });
  const topSeller = Object.entries(conteoMap).sort((a, b) => b[1] - a[1])[0];

  // --- FUNCIONES DE APOYO ---
  const resetForm = () => {
    setEditingId(null); setNombre(''); setPrecio(''); setStock(''); setDescripcion(''); setImagenUrl('');
  };

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/'); };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar registro?')) {
      await supabase.from('productos').delete().eq('id', id);
      fetchData();
    }
  };

  const startEdit = (prod: any) => {
    setEditingId(prod.id); setNombre(prod.nombre); setPrecio(prod.precio_venta.toString());
    setStock(prod.stock.toString()); setDescripcion(prod.descripcion || ''); setImagenUrl(prod.imagen_url || '');
    setActiveTab('stock'); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { nombre, precio_venta: parseFloat(precio), stock: parseInt(stock), descripcion, imagen_url: imagenUrl };
    if (editingId) await supabase.from('productos').update(payload).eq('id', editingId);
    else await supabase.from('productos').insert([payload]);
    resetForm();
    fetchData();
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;
      setUploading(true);
      const file = e.target.files[0];
      const fileName = `${Date.now()}-${file.name}`;
      await supabase.storage.from('productos').upload(fileName, file);
      const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
      setImagenUrl(data.publicUrl);
    } catch (error: any) { alert('Error: ' + error.message); } finally { setUploading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans text-slate-900">
      
      <aside className="fixed bottom-0 w-full lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-slate-900 text-white flex lg:flex-col z-40">
        <div className="hidden lg:flex p-8 items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl"><Package size={22}/></div>
          <span className="font-black text-xl italic tracking-tighter uppercase text-white">MotoPOS</span>
        </div>
        <nav className="flex flex-1 justify-around lg:justify-start lg:flex-col p-4 space-y-2">
          <button onClick={() => setActiveTab('stock')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'stock' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'}`}>
            <Box size={20}/> <span className="text-[10px] lg:text-sm">Inventario</span>
          </button>
          <button onClick={() => setActiveTab('ventas')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'ventas' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'}`}>
            <BarChart3 size={20}/> <span className="text-[10px] lg:text-sm">Estadísticas</span>
          </button>
          <button onClick={handleLogout} className="flex flex-col lg:flex-row items-center gap-3 p-3 text-slate-500 hover:text-red-400 transition-colors">
            <LogOut size={20}/> <span className="text-[10px] lg:text-sm font-bold uppercase tracking-tight">Salir</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-4 lg:p-10 pb-24 lg:pb-10 overflow-x-hidden">
        
        {activeTab === 'stock' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-300">
            {/* Formulario e Inventario (Sin cambios) */}
            <section className="xl:col-span-4 space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Editor de Producto</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="h-40 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden relative group">
                    {imagenUrl ? (
                      <div className="relative h-full w-full">
                        <img src={imagenUrl} className="w-full h-full object-cover" alt="preview" />
                        <button type="button" onClick={() => setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white/90 rounded-full text-red-500"><Trash2 size={16}/></button>
                      </div>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors">
                        {uploading ? <Loader2 className="animate-spin text-blue-600" /> : <Upload className="text-slate-300" />}
                        <span className="text-[10px] font-black text-slate-400 mt-2 uppercase text-center">Subir Foto</span>
                        <input type="file" className="hidden" onChange={handleUploadImage} />
                      </label>
                    )}
                  </div>
                  <input type="text" value={nombre} onChange={(e)=>setNombre(e.target.value)} placeholder="Nombre del repuesto" className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" required />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" value={precio} onChange={(e)=>setPrecio(e.target.value)} placeholder="Precio" className="p-4 bg-slate-50 rounded-2xl font-black text-blue-600 text-sm" required />
                    <input type="number" value={stock} onChange={(e)=>setStock(e.target.value)} placeholder="Stock" className="p-4 bg-slate-50 rounded-2xl font-black text-sm" required />
                  </div>
                  <textarea value={descripcion} onChange={(e)=>setDescripcion(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl outline-none h-20 text-sm italic" placeholder="Notas..." />
                  <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 shadow-xl transition-all uppercase text-xs tracking-widest">
                    {editingId ? 'Guardar Cambios' : 'Crear Producto'}
                  </button>
                  {editingId && <button onClick={resetForm} className="w-full text-slate-400 text-[10px] font-black uppercase mt-2">Cancelar</button>}
                </form>
              </div>
            </section>
            <section className="xl:col-span-8 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                <div className="relative w-full max-w-xs">
                   <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"/>
                   <input type="text" placeholder="Buscar..." className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl text-xs outline-none" onChange={(e)=>setSearchTerm(e.target.value)} />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <tbody className="divide-y divide-slate-50">
                    {productos.filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase())).map(prod => (
                      <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-2xl overflow-hidden border border-slate-100">
                              {prod.imagen_url ? <img src={prod.imagen_url} className="w-full h-full object-cover" alt={prod.nombre} /> : <ImageIcon className="m-auto h-full text-slate-200" />}
                            </div>
                            <div>
                              <p className="font-black text-slate-800 text-sm uppercase tracking-tighter">{prod.nombre}</p>
                              <p className="text-blue-600 font-black text-xs">${Number(prod.precio_venta).toLocaleString()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black ${prod.stock <= 3 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'}`}>
                            {prod.stock} DISP.
                          </span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={()=>startEdit(prod)} className="p-2 text-slate-400 hover:text-blue-600"><Edit3 size={18}/></button>
                            <button onClick={()=>setViewingProduct(prod)} className="p-2 text-slate-400 hover:text-black"><Eye size={18}/></button>
                            <button onClick={()=>handleDelete(prod.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h1 className="text-2xl font-black italic tracking-tighter uppercase">Análisis del Negocio</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button onClick={() => setActiveKpiDetail({title: 'Total Ventas', data: ventas})} className="text-left bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:border-blue-400 hover:shadow-lg transition-all active:scale-95 group">
                <div className="bg-green-100 text-green-600 p-3 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-colors"><DollarSign size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Ventas</p>
                  <h3 className="text-lg font-black text-slate-900 truncate tracking-tighter">${ingresoTotal.toLocaleString('es-CO')}</h3>
                </div>
              </button>

              <button onClick={() => setActiveKpiDetail({title: 'Promedio Por Venta', data: ventas})} className="text-left bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:border-blue-400 hover:shadow-lg transition-all active:scale-95 group">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors"><TrendingUp size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Promedio Por Ventas</p>
                  <h3 className="text-lg font-black text-slate-900 truncate tracking-tighter">${ticketPromedio.toLocaleString('es-CO')}</h3>
                </div>
              </button>

              <button onClick={() => setActiveKpiDetail({title: 'Valor de Inventario', data: productos})} className="text-left bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:border-blue-400 hover:shadow-lg transition-all active:scale-95 group">
                <div className="bg-purple-100 text-purple-600 p-3 rounded-2xl group-hover:bg-purple-600 group-hover:text-white transition-colors"><Package size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Valor Stock</p>
                  <h3 className="text-lg font-black text-slate-900 truncate tracking-tighter">${valorInventario.toLocaleString('es-CO')}</h3>
                </div>
              </button>

              <button onClick={() => setActiveKpiDetail({title: 'Referencias Críticas', data: bajoStockList})} className="text-left bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:border-blue-400 hover:shadow-lg transition-all active:scale-95 group">
                <div className={`p-3 rounded-2xl ${bajoStockList.length > 0 ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}><AlertTriangle size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Por Agotarse</p>
                  <h3 className="text-lg font-black text-slate-900 truncate tracking-tighter">{bajoStockList.length} Refs.</h3>
                </div>
              </button>
            </div>
            {/* Historial de ventas igual */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center"><h2 className="text-xs font-black uppercase tracking-tighter text-slate-500">Últimas Ventas Realizadas</h2></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                      <tr><th className="px-6 py-4">Fecha</th><th className="px-6 py-4">Productos</th><th className="px-6 py-4 text-right">Monto</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {ventas.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 text-[10px] font-bold text-slate-700">
                            {new Date(v.created_at).toLocaleDateString()}<br/>
                            <span className="text-slate-400 font-normal">{new Date(v.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {v.productos_vendidos?.map((p: any, i: number) => (
                                <span key={i} className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg font-bold">{p.nombre} (x{p.cantidad})</span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right font-black text-slate-900 text-xs">${(parseFloat(v.total) || 0).toLocaleString('es-CO')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl flex flex-col justify-center relative overflow-hidden">
                <h3 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-6 italic">Top Ventas</h3>
                {topSeller ? (
                   <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center text-blue-400 border border-blue-500/20"><Box size={24}/></div>
                    <div>
                      <p className="font-black uppercase italic tracking-tighter text-lg leading-tight">{topSeller[0]}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">{topSeller[1]} Unidades vendidas</p>
                    </div>
                  </div>
                ) : <p className="text-xs text-slate-500 italic">No hay ventas aún</p>}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL CORREGIDO: Muestra datos reales según sea PRODUCTO o VENTA */}
      {activeKpiDetail && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveKpiDetail(null)} />
          <div className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 bg-slate-50 border-b flex justify-between items-center font-black uppercase italic tracking-tighter text-slate-900">
              <h2>{activeKpiDetail.title}</h2>
              <button onClick={() => setActiveKpiDetail(null)} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20}/></button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
              {activeKpiDetail.data.length === 0 ? (
                <p className="text-center py-10 text-slate-400 text-xs italic">Sin registros</p>
              ) : activeKpiDetail.data.map((item, i) => {
                const esProducto = 'precio_venta' in item;
                const nombreMuestra = esProducto ? item.nombre : `Venta #${item.id.toString().slice(-4)}`;
                const valorMuestra = esProducto ? item.precio_venta : item.total;
                const subtexto = esProducto ? `Stock: ${item.stock}` : (item.created_at ? new Date(item.created_at).toLocaleDateString() : '');

                return (
                  <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-800 uppercase truncate">{nombreMuestra}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{subtexto}</p>
                    </div>
                    <p className="font-black text-blue-600 ml-4 flex-shrink-0">
                      ${(parseFloat(valorMuestra) || 0).toLocaleString('es-CO')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setViewingProduct(null)} />
          <div className="relative bg-white w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl">
            <div className="h-64 bg-slate-100">
              {viewingProduct.imagen_url ? <img src={viewingProduct.imagen_url} className="w-full h-full object-cover" alt="product" /> : <div className="h-full flex items-center justify-center text-slate-200"><ImageIcon size={64}/></div>}
            </div>
            <div className="p-10">
              <h2 className="text-2xl font-black text-slate-900 uppercase italic mb-2 tracking-tighter">{viewingProduct.nombre}</h2>
              <p className="text-slate-400 text-xs italic mb-8">"{viewingProduct.descripcion || 'Sin descripción.'}"</p>
              <div className="flex justify-between items-end border-t pt-6">
                <div><p className="text-[10px] font-black text-slate-300 uppercase">Precio</p><p className="text-3xl font-black text-blue-600">${Number(viewingProduct.precio_venta).toLocaleString()}</p></div>
                <div className="bg-slate-100 px-4 py-2 rounded-2xl font-black text-[10px] text-slate-500">STOCK: {viewingProduct.stock}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}