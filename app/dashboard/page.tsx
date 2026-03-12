'use client';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { createClient } from '../../lib/supabase';
import { 
  Package, LogOut, Trash2, Edit3, Search, 
  Eye, Image as ImageIcon, Upload, Loader2, 
  TrendingUp, DollarSign, BarChart3,
  Box, AlertTriangle, X, RefreshCcw, Download, FileText
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40}/></div>}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') === 'ventas' ? 'ventas' : 'stock';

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

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [pRes, vRes] = await Promise.all([
      supabase.from('productos').select('*').order('nombre'),
      supabase.from('ventas').select('*').order('created_at', { ascending: false })
    ]);
    if (pRes.data) setProductos(pRes.data);
    if (vRes.data) setVentas(vRes.data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleTabChange = (tab: 'stock' | 'ventas') => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', tab);
    router.push(`?${params.toString()}`);
  };

  // --- LÓGICA DE EXPORTACIÓN ---
  const exportToExcel = () => {
    const headers = ["ID Venta", "Fecha", "Productos", "Total"];
    const rows = ventas.map(v => [
      v.id,
      new Date(v.created_at).toLocaleDateString(),
      v.productos_vendidos?.map((p:any) => `${p.nombre} (x${p.cantidad})`).join(" - "),
      v.total
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "reporte_ventas_motopos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    window.print(); // La forma más limpia sin librerías pesadas, usando el layout del navegador
  };

  // --- CÁLCULOS KPI ---
  const ingresoTotal = ventas.reduce((acc, v) => acc + (parseFloat(v.total) || 0), 0);
  const valorInventario = productos.reduce((acc, p) => acc + (parseFloat(p.precio_venta) * parseInt(p.stock) || 0), 0);
  const ticketPromedio = ventas.length > 0 ? ingresoTotal / ventas.length : 0;
  const bajoStockList = productos.filter(p => (parseInt(p.stock) || 0) <= 3);

  // --- CRUD ORIGINAL ---
  const resetForm = () => { setEditingId(null); setNombre(''); setPrecio(''); setStock(''); setDescripcion(''); setImagenUrl(''); };
  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/'); };
  const handleDelete = async (id: string) => { if (confirm('¿Eliminar?')) { await supabase.from('productos').delete().eq('id', id); fetchData(); } };
  const startEdit = (prod: any) => {
    setEditingId(prod.id); setNombre(prod.nombre); setPrecio(prod.precio_venta.toString());
    setStock(prod.stock.toString()); setDescripcion(prod.descripcion || ''); setImagenUrl(prod.imagen_url || '');
    handleTabChange('stock');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { nombre, precio_venta: parseFloat(precio), stock: parseInt(stock), descripcion, imagen_url: imagenUrl };
    if (editingId) await supabase.from('productos').update(payload).eq('id', editingId);
    else await supabase.from('productos').insert([payload]);
    resetForm(); fetchData();
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    const file = e.target.files[0];
    const fileName = `${Date.now()}-${file.name}`;
    await supabase.storage.from('productos').upload(fileName, file);
    const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
    setImagenUrl(data.publicUrl);
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans text-slate-900 print:bg-white">
      
      {/* SIDEBAR (Oculto en impresión) */}
      <aside className="fixed bottom-0 w-full lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-slate-900 text-white flex lg:flex-col z-40 print:hidden">
        <div className="hidden lg:flex p-8 items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl"><Package size={22}/></div>
          <span className="font-black text-xl italic tracking-tighter uppercase">MotoPOS</span>
        </div>
        <nav className="flex flex-1 justify-around lg:justify-start lg:flex-col p-4 space-y-2">
          <button onClick={() => handleTabChange('stock')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'stock' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-800'}`}>
            <Box size={20}/> <span className="text-[10px] lg:text-sm">Inventario</span>
          </button>
          <button onClick={() => handleTabChange('ventas')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'ventas' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-800'}`}>
            <BarChart3 size={20}/> <span className="text-[10px] lg:text-sm">Estadísticas</span>
          </button>
          <button onClick={handleLogout} className="flex flex-col lg:flex-row items-center gap-3 p-3 text-slate-500 hover:text-red-400">
            <LogOut size={20}/> <span className="text-[10px] lg:text-sm font-bold uppercase">Salir</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-4 lg:p-10 pb-24 lg:pb-10 overflow-x-hidden print:p-0">
        
        {loading ? (
          <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40}/></div>
        ) : activeTab === 'stock' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-300 print:hidden">
            {/* EDITOR */}
            <section className="xl:col-span-4 space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 text-center">Nuevo Repuesto</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="h-40 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden relative group">
                    {imagenUrl ? (
                      <div className="relative h-full w-full">
                        <img src={imagenUrl} className="w-full h-full object-cover" alt="preview" />
                        <button type="button" onClick={() => setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white/90 rounded-full text-red-500"><Trash2 size={16}/></button>
                      </div>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100">
                        {uploading ? <Loader2 className="animate-spin text-blue-600" /> : <Upload className="text-slate-300" />}
                        <span className="text-[10px] font-black text-slate-400 mt-2 uppercase">Imagen</span>
                        <input type="file" className="hidden" onChange={handleUploadImage} />
                      </label>
                    )}
                  </div>
                  <input type="text" value={nombre} onChange={(e)=>setNombre(e.target.value)} placeholder="Nombre del Repuesto" className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm" required />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" value={precio} onChange={(e)=>setPrecio(e.target.value)} placeholder="Precio" className="p-4 bg-slate-50 rounded-2xl font-black text-blue-600 text-sm" required />
                    <input type="number" value={stock} onChange={(e)=>setStock(e.target.value)} placeholder="Stock" className="p-4 bg-slate-50 rounded-2xl font-black text-sm" required />
                  </div>
                  <textarea value={descripcion} onChange={(e)=>setDescripcion(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl outline-none h-20 text-sm italic" placeholder="Descripción..." />
                  <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 shadow-xl transition-all uppercase text-xs tracking-widest">
                    {editingId ? 'Actualizar' : 'Registrar Repuesto'}
                  </button>
                </form>
              </div>
            </section>
            
            {/* TABLA STOCK */}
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
                              {prod.imagen_url ? <img src={prod.imagen_url} className="w-full h-full object-cover" /> : <ImageIcon className="m-auto h-full text-slate-200" />}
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
          /* VISTA ESTADÍSTICAS */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h1 className="text-2xl font-black italic tracking-tighter uppercase">Análisis de Producción</h1>
              <div className="flex gap-2 print:hidden">
                <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase hover:bg-green-50 text-green-600 transition-all shadow-sm">
                  <Download size={14}/> Excel
                </button>
                <button onClick={exportToPDF} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase hover:bg-red-50 text-red-600 transition-all shadow-sm">
                  <FileText size={14}/> Reporte PDF
                </button>
                <button onClick={fetchData} className="p-2 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all">
                  <RefreshCcw size={16} className={loading ? 'animate-spin' : ''}/>
                </button>
              </div>
            </div>
            
            {/* CARDS KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-4">
              <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-green-100 text-green-600 p-3 rounded-2xl"><DollarSign size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase">Ingresos Reales</p>
                  <h3 className="text-lg font-black">${ingresoTotal.toLocaleString('es-CO')}</h3>
                </div>
              </div>
              <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-2xl"><TrendingUp size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase">Ticket Promedio</p>
                  <h3 className="text-lg font-black">${ticketPromedio.toLocaleString('es-CO')}</h3>
                </div>
              </div>
              <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="bg-purple-100 text-purple-600 p-3 rounded-2xl"><Package size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase">Valor Inventario</p>
                  <h3 className="text-lg font-black">${valorInventario.toLocaleString('es-CO')}</h3>
                </div>
              </div>
              <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${bajoStockList.length > 0 ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}><AlertTriangle size={20}/></div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-slate-400 uppercase">Alertas Stock</p>
                  <h3 className="text-lg font-black">{bajoStockList.length} Repuestos</h3>
                </div>
              </div>
            </div>

            {/* TABLA DE VENTAS HISTORIAL */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 font-black text-xs uppercase text-slate-500 tracking-widest">Registro de Ventas en Producción</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                    <tr><th className="px-6 py-4">Fecha</th><th className="px-6 py-4">Detalle Repuestos</th><th className="px-6 py-4 text-right">Monto</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {ventas.length === 0 ? (
                      <tr><td colSpan={3} className="px-6 py-20 text-center text-slate-300 font-black uppercase text-[10px] italic">No hay ventas registradas aún</td></tr>
                    ) : (
                      ventas.map((v) => (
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODALES (Ocultos en impresión) */}
      {activeKpiDetail && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 print:hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setActiveKpiDetail(null)} />
          <div className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 bg-slate-50 border-b flex justify-between items-center font-black uppercase italic tracking-tighter text-slate-900">
              <h2>{activeKpiDetail.title}</h2>
              <button onClick={() => setActiveKpiDetail(null)} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20}/></button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
              {activeKpiDetail.data.map((item, i) => {
                const esProducto = 'precio_venta' in item;
                return (
                  <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-800 uppercase truncate">{esProducto ? item.nombre : `Venta #${item.id.toString().slice(-4)}`}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{esProducto ? `Stock: ${item.stock}` : new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                    <p className="font-black text-blue-600 ml-4">${(parseFloat(esProducto ? item.precio_venta : item.total) || 0).toLocaleString('es-CO')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}