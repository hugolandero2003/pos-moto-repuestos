'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { createClient } from '@/lib/supabase';
import {
  Package, LogOut, Trash2, Edit3, Search,
  Eye, Image as ImageIcon, Upload, Loader2,
  TrendingUp, DollarSign, BarChart3,
  Box, AlertTriangle, X, RefreshCcw, Download, FileText,
  Users, Settings
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Toaster, toast } from 'sonner';
import { useProductos, useVentas, useClientes } from '@/lib/hooks';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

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

  // Hooks personalizados
  const { productos, loading: loadingProductos, crearProducto, actualizarProducto, eliminarProducto } = useProductos();
  const { ventas, loading: loadingVentas } = useVentas();
  const { clientes } = useClientes();

  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [kpiDetail, setKpiDetail] = useState<{title: string, data: any[]} | null>(null);

  const handleTabChange = (tab: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', tab);
    router.push(`?${params.toString()}`);
  };

  const resetForm = () => {
    setEditingId(null);
    setNombre('');
    setPrecio('');
    setStock('');
    setDescripcion('');
    setImagenUrl('');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de que desea eliminar este producto?')) {
      const result = await eliminarProducto(id);
      if (result.success) {
        toast.success('Producto eliminado correctamente');
      } else {
        toast.error(result.error || 'Error al eliminar');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nombre || !precio || !stock) {
      toast.error('Completa todos los campos requeridos');
      return;
    }

    const productData = {
      nombre,
      descripcion,
      precio_venta: parseFloat(precio),
      stock: parseInt(stock),
      imagen_url: imagenUrl,
    };

    let result;
    if (editingId) {
      result = await actualizarProducto(editingId, productData);
      if (result.success) {
        toast.success('Producto actualizado correctamente');
      }
    } else {
      result = await crearProducto(productData);
      if (result.success) {
        toast.success('Producto creado correctamente');
      }
    }
    
    if (result.success) {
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

    const { error: uploadError } = await supabase.storage
      .from('productos')
      .upload(fileName, file);

    if (uploadError) {
      toast.error('Error al subir imagen');
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
    setImagenUrl(data.publicUrl);
    setUploading(false);
  };

  const startEdit = (product: any) => {
    setEditingId(product.id);
    setNombre(product.nombre);
    setPrecio(product.precio_venta.toString());
    setStock(product.stock.toString());
    setDescripcion(product.descripcion || '');
    setImagenUrl(product.imagen_url || '');
  };

  const exportToExcel = () => {
    const headers = ['Fecha', 'Cliente', 'Productos', 'Total'];
    const rows = ventas.map((v: any) => [
      new Date(v.created_at).toLocaleDateString(),
      v.cliente_id ? 'Cliente registrado' : 'Sin cliente',
      v.productos_vendidos?.map((p: any) => `${p.nombre} (x${p.cantidad})`).join(', ') || '',
      parseFloat(v.total) || 0
    ]);

    let csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "reporte_ventas.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // KPI Calculations
  const ingresoTotal = ventas.reduce((acc: number, v: any) => acc + (parseFloat(v.total) || 0), 0);
  const valorInventario = productos.reduce((acc: number, p: any) => acc + (parseFloat(p.precio_venta) * parseInt(p.stock) || 0), 0);
  const ticketPromedio = ventas.length > 0 ? ingresoTotal / ventas.length : 0;
  const bajoStockList = productos.filter((p: any) => (parseInt(p.stock) || 0) <= 3);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans text-slate-900">
      <Toaster />

      {/* SIDEBAR */}
      <aside className="fixed bottom-0 w-full lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-slate-900 text-white flex lg:flex-col z-40">
        <div className="hidden lg:flex p-8 items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl"><Package size={22} /></div>
          <span className="font-black text-xl italic tracking-tighter uppercase">MotoPOS</span>
        </div>

        <nav className="flex flex-1 justify-around lg:justify-start lg:flex-col p-4 space-y-2">
          <button 
            onClick={() => handleTabChange('stock')}
            className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'stock' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
          >
            <Box size={20} /> <span className="text-[10px] lg:text-sm">Inventario</span>
          </button>
          <button 
            onClick={() => handleTabChange('ventas')}
            className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'ventas' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
          >
            <BarChart3 size={20} /> <span className="text-[10px] lg:text-sm">Ventas</span>
          </button>
          <button 
            onClick={() => handleTabChange('clientes')}
            className={`flex flex-col lg:flex-row items-center gap-3 p-3 rounded-2xl font-bold transition-all ${activeTab === 'clientes' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
          >
            <Users size={20} /> <span className="text-[10px] lg:text-sm">Clientes</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex flex-col lg:flex-row items-center gap-3 p-3 text-slate-500 hover:text-red-400 font-bold transition-all"
          >
            <LogOut size={20} /> <span className="text-[10px] lg:text-sm">Salir</span>
          </button>
        </nav>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-4 lg:p-10 pb-24 lg:pb-10 overflow-x-hidden">
        {loadingProductos || loadingVentas ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
        ) : activeTab === 'stock' ? (
          <StockTab
            productos={productos}
            editingId={editingId}
            nombre={nombre}
            setNombre={setNombre}
            precio={precio}
            setPrecio={setPrecio}
            stock={stock}
            setStock={setStock}
            descripcion={descripcion}
            setDescripcion={setDescripcion}
            imagenUrl={imagenUrl}
            setImagenUrl={setImagenUrl}
            uploading={uploading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            handleUploadImage={handleUploadImage}
            handleSubmit={handleSubmit}
            startEdit={startEdit}
            handleDelete={handleDelete}
            resetForm={resetForm}
          />
        ) : activeTab === 'ventas' ? (
          <VentasTab
            ventas={ventas}
            ingresoTotal={ingresoTotal}
            ticketPromedio={ticketPromedio}
            valorInventario={valorInventario}
            bajoStockList={bajoStockList}
            exportToExcel={exportToExcel}
            setKpiDetail={setKpiDetail}
          />
        ) : (
          <ClientesTab clientes={clientes} />
        )}
      </main>

      {/* MODAL DE DETALLES KPI */}
      {kpiDetail && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-200">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            onClick={() => setKpiDetail(null)} 
          />
          <div className="relative bg-white w-full md:max-w-lg rounded-t-3xl md:rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden max-h-[90vh] md:max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom-5 md:zoom-in-95 duration-300">
            <button 
              onClick={() => setKpiDetail(null)}
              className="absolute top-4 right-4 md:top-6 md:right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} className="text-slate-400 md:w-6 md:h-6" />
            </button>
            
            <h2 className="text-xl md:text-2xl font-black text-slate-900 italic tracking-tighter mb-6 pr-8">{kpiDetail.title}</h2>
            
            <div className="space-y-2 md:space-y-3 max-h-[calc(90vh-200px)] md:max-h-[calc(80vh-200px)] overflow-y-auto">
              {kpiDetail.data.length === 0 ? (
                <p className="text-slate-500 text-center py-8 text-sm">Sin datos disponibles</p>
              ) : kpiDetail.title === 'Ticket Promedio' ? (
                <div className="bg-slate-50 p-4 md:p-5 rounded-2xl">
                  <p className="text-xs md:text-sm font-bold text-slate-600">Promedio: <span className="text-blue-600 text-lg md:text-xl">${kpiDetail.data[0]?.promedio.toLocaleString('es-CO')}</span></p>
                  <p className="text-xs text-slate-400 mt-2">Total de ventas: {kpiDetail.data[0]?.total_ventas}</p>
                </div>
              ) : kpiDetail.title === 'Alertas Stock' ? (
                kpiDetail.data.map((item: any, i: number) => (
                  <div key={i} className="bg-orange-50 border border-orange-100 p-3 md:p-4 rounded-2xl">
                    <p className="font-bold text-slate-900 text-sm md:text-base">{item.nombre}</p>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-xs md:text-sm">
                      <span>Stock: <strong>{item.stock}</strong></span>
                      <span>Precio: <strong>${item.precio.toLocaleString('es-CO')}</strong></span>
                    </div>
                  </div>
                ))
              ) : (
                kpiDetail.data.map((item: any, i: number) => (
                  <div key={i} className="bg-green-50 border border-green-100 p-3 md:p-4 rounded-2xl">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm md:text-base truncate">{item.cliente}</p>
                        <p className="text-xs text-slate-500">{item.fecha}</p>
                      </div>
                      <p className="font-black text-green-600 text-sm md:text-base flex-shrink-0">${item.monto.toLocaleString('es-CO')}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stock Tab Component
function StockTab(props: any) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-300">
      {/* EDITOR */}
      <section className="xl:col-span-4 space-y-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 text-center">
            {props.editingId ? 'Editar Repuesto' : 'Nuevo Repuesto'}
          </h2>
          <form onSubmit={props.handleSubmit} className="space-y-4">
            <div className="h-40 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden relative group">
              {props.imagenUrl ? (
                <div className="relative h-full w-full">
                  <img src={props.imagenUrl} className="w-full h-full object-cover" alt="preview" />
                  <button type="button" onClick={() => props.setImagenUrl('')} className="absolute top-2 right-2 p-2 bg-white/90 rounded-full text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100">
                  {props.uploading ? (
                    <Loader2 className="animate-spin text-blue-600" />
                  ) : (
                    <Upload className="text-slate-300" />
                  )}
                  <span className="text-[10px] font-black text-slate-400 mt-2 uppercase">Imagen</span>
                  <input type="file" className="hidden" onChange={props.handleUploadImage} accept="image/*" />
                </label>
              )}
            </div>

            <input
              type="text"
              value={props.nombre}
              onChange={(e) => props.setNombre(e.target.value)}
              placeholder="Nombre del Repuesto"
              className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-blue-500"
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                value={props.precio}
                onChange={(e) => props.setPrecio(e.target.value)}
                placeholder="Precio"
                className="p-4 bg-slate-50 rounded-2xl font-black text-blue-600 text-sm border border-slate-100"
                step="0.01"
                required
              />
              <input
                type="number"
                value={props.stock}
                onChange={(e) => props.setStock(e.target.value)}
                placeholder="Stock"
                className="p-4 bg-slate-50 rounded-2xl font-black text-sm border border-slate-100"
                required
              />
            </div>

            <textarea
              value={props.descripcion}
              onChange={(e) => props.setDescripcion(e.target.value)}
              className="w-full p-4 bg-slate-50 rounded-xl outline-none h-20 text-sm italic border border-slate-100"
              placeholder="Descripción..."
            />

            <button
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black hover:bg-blue-600 shadow-xl transition-all uppercase text-xs tracking-widest"
            >
              {props.editingId ? 'Actualizar' : 'Registrar Repuesto'}
            </button>
          </form>
        </div>
      </section>

      {/* TABLA STOCK */}
      <section className="xl:col-span-8 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-black italic tracking-tighter">Inventario</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Buscar..."
              className="px-4 py-2 bg-slate-50 rounded-xl text-xs outline-none border border-slate-100"
              onChange={(e) => props.setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-4">Producto</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Precio</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {props.productos
                .filter((p: any) => p.nombre.toLowerCase().includes(props.searchTerm.toLowerCase()))
                .map((prod: any) => (
                  <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden">
                          {prod.imagen_url && <img src={prod.imagen_url} className="w-full h-full object-cover" alt={prod.nombre} />}
                        </div>
                        <div>
                          <p className="font-black text-slate-800 text-sm uppercase">{prod.nombre}</p>
                          <p className="text-[9px] text-slate-400">{prod.descripcion}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black ${prod.stock <= 3 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'}`}>
                        {prod.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-blue-600">${prod.precio_venta.toLocaleString('es-CO')}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => props.startEdit(prod)} className="p-2 text-slate-400 hover:text-blue-600">
                        <Edit3 size={18} />
                      </button>
                      <button onClick={() => props.handleDelete(prod.id)} className="p-2 text-slate-400 hover:text-red-500">
                        <Trash2 size={18} />
                      </button>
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

// Ventas Tab Component
function VentasTab(props: any) {
  const getDetailData = (title: string) => {
    switch(title) {
      case 'Ingresos Totales':
        return props.ventas.map((v: any) => ({
          fecha: new Date(v.created_at).toLocaleDateString(),
          monto: parseFloat(v.total) || 0,
          cliente: v.cliente_id ? 'Registrado' : 'No registrado'
        }));
      case 'Ticket Promedio':
        return [{promedio: props.ticketPromedio, total_ventas: props.ventas.length}];
      case 'Alertas Stock':
        return props.bajoStockList.map((p: any) => ({
          nombre: p.nombre,
          stock: p.stock,
          precio: p.precio_venta
        }));
      default:
        return [];
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-black italic tracking-tighter uppercase">Análisis de Ventas</h1>
        <button
          onClick={props.exportToExcel}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase hover:bg-green-50 text-green-600 transition-all shadow-sm"
        >
          <Download size={14} />
          Excel
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button onClick={() => props.setKpiDetail({title: 'Ingresos Totales', data: getDetailData('Ingresos Totales')})} className="text-left">
          <KPICard title="Ingresos Totales" value={`$${props.ingresoTotal.toLocaleString('es-CO')}`} icon={DollarSign} color="green" />
        </button>
        <button onClick={() => props.setKpiDetail({title: 'Ticket Promedio', data: getDetailData('Ticket Promedio')})} className="text-left">
          <KPICard title="Ticket Promedio" value={`$${props.ticketPromedio.toLocaleString('es-CO')}`} icon={TrendingUp} color="blue" />
        </button>
        <button className="text-left">
          <KPICard title="Valor Inventario" value={`$${props.valorInventario.toLocaleString('es-CO')}`} icon={Package} color="purple" />
        </button>
        <button onClick={() => props.setKpiDetail({title: 'Alertas Stock', data: getDetailData('Alertas Stock')})} className="text-left">
          <KPICard title="Alertas Stock" value={props.bajoStockList.length} icon={AlertTriangle} color={props.bajoStockList.length > 0 ? 'orange' : 'slate'} />
        </button>
      </div>

      {/* Tabla de Ventas */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 font-black text-xs uppercase text-slate-500 tracking-widest">
          Historial de Ventas
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Productos</th>
                <th className="px-6 py-4 text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {props.ventas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-300 font-black uppercase text-[10px] italic">
                    No hay ventas registradas
                  </td>
                </tr>
              ) : (
                props.ventas.map((v: any) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-[10px] font-bold text-slate-700">
                      {new Date(v.created_at).toLocaleDateString()}
                      <br />
                      <span className="text-slate-400 font-normal">
                        {new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-bold text-slate-600">
                      {v.cliente_id ? 'Cliente registrado' : 'Sin cliente'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {v.productos_vendidos?.map((p: any, i: number) => (
                          <span key={i} className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg font-bold">
                            {p.nombre} (x{p.cantidad})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 text-xs">
                      ${(parseFloat(v.total) || 0).toLocaleString('es-CO')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Clientes Tab Component
function ClientesTab(props: any) {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="text-2xl font-black italic tracking-tighter uppercase">Gestión de Clientes</h1>
        <div className="w-full md:w-64">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              placeholder="Buscar cliente..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500/10"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 font-black text-xs uppercase text-slate-500 tracking-widest">
          Clientes Registrados
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4">Fecha Registro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {props.clientes
                .filter((c: any) => c.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((cliente: any) => (
                  <tr key={cliente.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">{cliente.nombre}</td>
                    <td className="px-6 py-4 text-[10px] text-slate-600">{cliente.email}</td>
                    <td className="px-6 py-4 text-[10px] text-slate-600">{cliente.telefono}</td>
                    <td className="px-6 py-4 text-[10px] text-slate-400">
                      {new Date(cliente.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// KPI Card Component
function KPICard({ title, value, icon: Icon, color = 'slate' }: any) {
  const colorMap: any = {
    green: 'bg-green-100 text-green-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    slate: 'bg-slate-100 text-slate-400',
  };

  return (
    <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition-all">
      <div className={`p-3 rounded-2xl ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-black text-slate-400 uppercase">{title}</p>
        <h3 className="text-lg font-black text-slate-900 truncate">{value}</h3>
      </div>
    </div>
  );
}
