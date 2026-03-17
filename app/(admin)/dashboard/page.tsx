'use client';

import { useState, Suspense } from 'react';
import { createClient } from '@/lib/supabase';
import {
  Package, LogOut, Trash2, Edit3, Search,
  Upload, Loader2, TrendingUp, DollarSign, BarChart3,
  Box, AlertTriangle, X, Download, Users, Image as ImageIcon
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Toaster, toast } from 'sonner';
import { useProductos, useVentas, useClientes } from '@/lib/hooks';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

// 1. Interfaz estricta para Clientes
interface Cliente {
  id: string;
  nombre: string;
  identificacion?: string;
  email?: string;
  telefono?: string;
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>}>
        <AdminDashboardContent />
      </Suspense>
    </ProtectedRoute>
  );
}

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'stock';
  const supabase = createClient();

  // Hooks de datos
  const { productos, loading: loadingProductos, crearProducto, actualizarProducto, eliminarProducto } = useProductos();
  const { ventas, loading: loadingVentas } = useVentas();
  const { clientes, loading: loadingClientes, actualizarCliente, eliminarCliente } = useClientes();

  // Estados para Stock
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  // Estados para Clientes y KPIs
  const [editClienteData, setEditClienteData] = useState<Cliente | null>(null);
  const [kpiDetail, setKpiDetail] = useState<{title: string, data: any[]} | null>(null);

  const handleTabChange = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', tab);
    router.push(`?${params.toString()}`);
  };

  // --- LÓGICA DE PRODUCTOS ---
  const resetForm = () => {
    setEditingId(null);
    setNombre('');
    setPrecio('');
    setStock('');
    setDescripcion('');
    setImagenUrl('');
  };

  const handleSubmitProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !precio || !stock) return toast.error('Completa los campos requeridos');

    const productData = { nombre, descripcion, precio_venta: parseFloat(precio), stock: parseInt(stock), imagen_url: imagenUrl };
    const result = editingId ? await actualizarProducto(editingId, productData) : await crearProducto(productData);
    
    if (result.success) {
      toast.success(editingId ? 'Producto actualizado' : 'Producto creado');
      resetForm();
    } else {
      toast.error(result.error || 'Error al guardar');
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fileName = `${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from('productos').upload(fileName, file);
    if (uploadError) {
      toast.error('Error al subir imagen');
    } else {
      const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
      setImagenUrl(data.publicUrl);
    }
    setUploading(false);
  };

  // --- LÓGICA DE CLIENTES (SOLUCIÓN DEFINITIVA TS) ---
  const handleActualizarCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editClienteData) return;

    const payload = {
      nombre: editClienteData.nombre,
      identificacion: editClienteData.identificacion ?? '',
      email: editClienteData.email ?? '',
      telefono: editClienteData.telefono ?? ''
    };

    const { success, error } = await actualizarCliente(editClienteData.id, payload as any);

    if (success) {
      toast.success('Cliente actualizado');
      setEditClienteData(null);
    } else {
      toast.error(error || 'Error al actualizar');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  // KPIs
  const ingresoTotal = ventas.reduce((acc: number, v: any) => acc + (parseFloat(v.total) || 0), 0);
  const valorInventario = productos.reduce((acc: number, p: any) => acc + (parseFloat(p.precio_venta) * parseInt(p.stock) || 0), 0);
  const ticketPromedio = ventas.length > 0 ? ingresoTotal / ventas.length : 0;
  const bajoStockList = productos.filter((p: any) => (parseInt(p.stock) || 0) <= 3);

  const exportToExcel = () => {
    const headers = ['Fecha', 'Cliente', 'Total'];
    const rows = ventas.map((v: any) => [new Date(v.created_at).toLocaleDateString(), v.cliente_id ? 'Registrado' : 'Anónimo', v.total]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "reporte_ventas.csv");
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans text-slate-900">
      <Toaster position="top-right" richColors />

      {/* SIDEBAR */}
      <aside className="fixed bottom-0 w-full lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-slate-900 text-white flex lg:flex-col z-40">
        <div className="hidden lg:flex p-8 items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl"><Package size={22} /></div>
          <span className="font-black text-xl italic uppercase tracking-tighter">KILLA MOTORS</span>
        </div>
        <nav className="flex flex-1 justify-around lg:justify-start lg:flex-col p-4 space-y-2">
          <button onClick={() => handleTabChange('stock')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'stock' ? 'bg-blue-600' : 'text-slate-500 hover:bg-slate-800'}`}><Box size={20} /> <span className="text-[10px] lg:text-sm">Inventario</span></button>
          <button onClick={() => handleTabChange('ventas')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'ventas' ? 'bg-blue-600' : 'text-slate-500 hover:bg-slate-800'}`}><BarChart3 size={20} /> <span className="text-[10px] lg:text-sm">Ventas</span></button>
          <button onClick={() => handleTabChange('clientes')} className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'clientes' ? 'bg-blue-600' : 'text-slate-500 hover:bg-slate-800'}`}><Users size={20} /> <span className="text-[10px] lg:text-sm">Clientes</span></button>
          <button onClick={handleLogout} className="flex flex-col lg:flex-row items-center gap-3 p-3 text-slate-500 hover:text-red-400 font-bold"><LogOut size={20} /> <span className="text-[10px] lg:text-sm">Salir</span></button>
        </nav>
      </aside>

      <main className="flex-1 p-4 lg:p-10 pb-24 lg:pb-10 overflow-x-hidden">
        {loadingProductos || loadingVentas ? (
          <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
        ) : activeTab === 'stock' ? (
          <StockTab 
            productos={productos} editingId={editingId} nombre={nombre} setNombre={setNombre} 
            precio={precio} setPrecio={setPrecio} stock={stock} setStock={setStock} 
            descripcion={descripcion} setDescripcion={setDescripcion} imagenUrl={imagenUrl} 
            setImagenUrl={setImagenUrl} uploading={uploading} searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm} handleUploadImage={handleUploadImage} 
            handleSubmit={handleSubmitProducto} startEdit={(p: any) => { setEditingId(p.id); setNombre(p.nombre); setPrecio(p.precio_venta.toString()); setStock(p.stock.toString()); setDescripcion(p.descripcion || ''); setImagenUrl(p.imagen_url || ''); }} 
            handleDelete={(id: string) => confirm('¿Eliminar?') && eliminarProducto(id)} resetForm={resetForm}
          />
        ) : activeTab === 'ventas' ? (
          <VentasTab 
            ventas={ventas} ingresoTotal={ingresoTotal} ticketPromedio={ticketPromedio} 
            valorInventario={valorInventario} bajoStockList={bajoStockList} 
            exportToExcel={exportToExcel} setKpiDetail={setKpiDetail}
          />
        ) : (
          <ClientesTab 
            clientes={clientes} 
            onEditar={(c: Cliente) => setEditClienteData(c)}
            onEliminar={(id: string) => confirm('¿Eliminar cliente?') && eliminarCliente(id)}
          />
        )}
      </main>

      {/* MODAL EDITAR CLIENTE */}
      {editClienteData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setEditClienteData(null)} />
          <div className="relative bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-black italic uppercase mb-6">Editar Cliente</h2>
            <form onSubmit={handleActualizarCliente} className="space-y-4">
              <input type="text" value={editClienteData.nombre ?? ''} onChange={e => setEditClienteData({...editClienteData, nombre: e.target.value})} placeholder="Nombre" className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-sm outline-none" />
              <input type="text" value={editClienteData.identificacion ?? ''} onChange={e => setEditClienteData({...editClienteData, identificacion: e.target.value})} placeholder="Identificación" className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-sm outline-none" />
              <div className="grid grid-cols-2 gap-4">
                <input type="email" value={editClienteData.email ?? ''} onChange={e => setEditClienteData({...editClienteData, email: e.target.value})} placeholder="Email" className="p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-sm outline-none" />
                <input type="text" value={editClienteData.telefono ?? ''} onChange={e => setEditClienteData({...editClienteData, telefono: e.target.value})} placeholder="Teléfono" className="p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-sm outline-none" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setEditClienteData(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase">Cancelar</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg shadow-blue-100">Actualizar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES KPI */}
      {kpiDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setKpiDetail(null)} />
          <div className="relative bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black italic uppercase tracking-tighter">{kpiDetail.title}</h2>
              <button onClick={() => setKpiDetail(null)} className="text-slate-300 hover:text-slate-600"><X size={24} /></button>
            </div>
            <div className="space-y-3">
              {kpiDetail.data.map((item: any, i: number) => (
                <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{item.cliente || item.nombre}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase">{item.fecha || `Stock: ${item.stock}`}</p>
                  </div>
                  <p className="font-black text-blue-600 text-sm">${(item.monto || item.precio || 0).toLocaleString('es-CO')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- COMPONENTES DE PESTAÑAS (Mantenidos de tu código original) ---

function StockTab(props: any) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-300">
      <section className="xl:col-span-4 space-y-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 text-center">{props.editingId ? 'Editar Repuesto' : 'Nuevo Repuesto'}</h2>
          <form onSubmit={props.handleSubmit} className="space-y-4">
            <div className="h-40 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden relative group">
              {props.imagenUrl ? (
                <div className="relative h-full w-full">
                  <img src={props.imagenUrl} className="w-full h-full object-cover" alt="preview" />
                  <button type="button" onClick={() => props.setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white/90 rounded-full text-red-500"><Trash2 size={16} /></button>
                </div>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100">
                  {props.uploading ? <Loader2 className="animate-spin text-blue-600" /> : <Upload className="text-slate-300" />}
                  <span className="text-[10px] font-black text-slate-400 mt-2 uppercase">Imagen</span>
                  <input type="file" className="hidden" onChange={props.handleUploadImage} accept="image/*" />
                </label>
              )}
            </div>
            <input type="text" value={props.nombre} onChange={(e) => props.setNombre(e.target.value)} placeholder="Nombre del Repuesto" className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-blue-600" required />
            <div className="grid grid-cols-2 gap-4">
              <input type="number" value={props.precio} onChange={(e) => props.setPrecio(e.target.value)} placeholder="Precio" className="p-4 bg-slate-50 rounded-2xl font-black text-blue-600 text-sm border border-slate-100" required />
              <input type="number" value={props.stock} onChange={(e) => props.setStock(e.target.value)} placeholder="Stock" className="p-4 bg-slate-50 rounded-2xl font-black text-sm border border-slate-100" required />
            </div>
            <textarea value={props.descripcion} onChange={(e) => props.setDescripcion(e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl outline-none h-20 text-sm italic border border-slate-100" placeholder="Descripción..." />
            <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 shadow-xl transition-all uppercase text-xs tracking-widest">{props.editingId ? 'Actualizar' : 'Registrar Repuesto'}</button>
          </form>
        </div>
      </section>

      <section className="xl:col-span-8 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-black italic tracking-tighter">Inventario</h2>
          <input type="text" placeholder="Buscar..." className="px-4 py-2 bg-slate-50 rounded-xl text-xs outline-none border border-slate-100" onChange={(e) => props.setSearchTerm(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
              <tr><th className="px-6 py-4">Producto</th><th className="px-6 py-4">Stock</th><th className="px-6 py-4">Precio</th><th className="px-6 py-4 text-right">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {props.productos.filter((p: any) => p.nombre.toLowerCase().includes(props.searchTerm.toLowerCase())).map((prod: any) => (
                <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden">{prod.imagen_url && <img src={prod.imagen_url} className="w-full h-full object-cover" />}</div>
                      <div><p className="font-black text-slate-800 text-sm uppercase">{prod.nombre}</p></div>
                    </div>
                  </td>
                  <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-[10px] font-black ${prod.stock <= 3 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'}`}>{prod.stock}</span></td>
                  <td className="px-6 py-4 font-black text-blue-600">${prod.precio_venta.toLocaleString('es-CO')}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => props.startEdit(prod)} className="p-2 text-slate-400 hover:text-blue-600"><Edit3 size={18} /></button>
                    <button onClick={() => props.handleDelete(prod.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function VentasTab(props: any) {
  const getDetailData = (title: string) => {
    if (title === 'Ingresos Totales') return props.ventas.map((v: any) => ({ fecha: new Date(v.created_at).toLocaleDateString(), monto: v.total, cliente: v.cliente_id ? 'Registrado' : 'Anónimo' }));
    if (title === 'Alertas Stock') return props.bajoStockList.map((p: any) => ({ nombre: p.nombre, stock: p.stock, precio: p.precio_venta }));
    return [];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black italic uppercase tracking-tighter">Análisis de Ventas</h1>
        <button onClick={props.exportToExcel} className="px-4 py-2 bg-white border rounded-xl text-[10px] font-black uppercase text-green-600"><Download size={14} className="inline mr-2" />Excel</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Ingresos" value={`$${props.ingresoTotal.toLocaleString('es-CO')}`} icon={DollarSign} color="green" onClick={() => props.setKpiDetail({title: 'Ingresos Totales', data: getDetailData('Ingresos Totales')})} />
        <KPICard title="Ticket Promedio" value={`$${props.ticketPromedio.toLocaleString('es-CO')}`} icon={TrendingUp} color="blue" />
        <KPICard title="Valor Inventario" value={`$${props.valorInventario.toLocaleString('es-CO')}`} icon={Package} color="purple" />
        <KPICard title="Alertas Stock" value={props.bajoStockList.length} icon={AlertTriangle} color="orange" onClick={() => props.setKpiDetail({title: 'Alertas Stock', data: getDetailData('Alertas Stock')})} />
      </div>
      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="p-6 border-b font-black text-[10px] uppercase text-slate-400 tracking-widest">Historial Reciente</div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 font-black uppercase text-slate-400"><tr><th className="px-6 py-4">Fecha</th><th className="px-6 py-4">Productos</th><th className="px-6 py-4 text-right">Monto</th></tr></thead>
          <tbody className="divide-y divide-slate-50">
            {props.ventas.map((v: any) => (
              <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-bold">{new Date(v.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4">{v.productos_vendidos?.map((p: any) => `${p.nombre} (x${p.cantidad})`).join(', ')}</td>
                <td className="px-6 py-4 text-right font-black text-blue-600">${parseFloat(v.total).toLocaleString('es-CO')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ClientesTab({ clientes, onEditar, onEliminar }: any) {
  const [q, setQ] = useState('');
  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-8 border-b border-slate-50 flex justify-between items-center">
        <h2 className="text-xl font-black italic uppercase tracking-tighter">Clientes</h2>
        <input type="text" placeholder="Buscar..." className="px-4 py-2 bg-slate-50 rounded-xl text-xs outline-none border" onChange={(e) => setQ(e.target.value)} />
      </div>
      <table className="w-full text-left">
        <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
          <tr><th className="px-8 py-5">Nombre</th><th className="px-8 py-5">Identificación</th><th className="px-8 py-5 text-right">Acciones</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {clientes.filter((c: any) => c.nombre.toLowerCase().includes(q.toLowerCase())).map((c: any) => (
            <tr key={c.id} className="hover:bg-slate-50/50 group">
              <td className="px-8 py-5 flex items-center gap-3"><Users size={16} className="text-slate-300" /><span className="font-black text-xs uppercase">{c.nombre}</span></td>
              <td className="px-8 py-5 text-[10px] font-bold text-slate-400">{c.identificacion || 'N/A'}</td>
              <td className="px-8 py-5 text-right space-x-2">
                <button onClick={() => onEditar(c)} className="p-2 text-slate-300 hover:text-blue-600"><Edit3 size={18} /></button>
                <button onClick={() => onEliminar(c.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={18} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KPICard({ title, value, icon: Icon, color, onClick }: any) {
  const colors: any = { green: 'bg-green-100 text-green-600', blue: 'bg-blue-100 text-blue-600', purple: 'bg-purple-100 text-purple-600', orange: 'bg-orange-100 text-orange-600' };
  return (
    <div onClick={onClick} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all cursor-pointer">
      <div className={`p-3 rounded-2xl ${colors[color]}`}><Icon size={20} /></div>
      <div className="min-w-0">
        <p className="text-[9px] font-black text-slate-400 uppercase">{title}</p>
        <h3 className="text-lg font-black text-slate-900 truncate tracking-tighter">{value}</h3>
      </div>
    </div>
  );
}