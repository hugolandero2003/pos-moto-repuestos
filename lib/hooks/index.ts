import { useState, useEffect, useCallback } from 'react';
import { createClient } from '../supabase';
import { Producto, Venta, Cliente } from '@/types';

/**
 * Hook para manejar productos
 */
export const useProductos = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('productos')
        .select('*')
        .order('nombre');
      
      if (err) throw err;
      setProductos(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const crearProducto = useCallback(async (producto: Omit<Producto, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase
        .from('productos')
        .insert([producto])
        .select()
        .single();
      
      if (err) throw err;
      setProductos(prev => [...prev, data]);
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al crear producto';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  const actualizarProducto = useCallback(async (id: string, updates: Partial<Producto>) => {
    try {
      const { data, error: err } = await supabase
        .from('productos')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (err) throw err;
      setProductos(prev => prev.map(p => p.id === id ? data : p));
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al actualizar producto';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  const eliminarProducto = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase
        .from('productos')
        .delete()
        .eq('id', id);
      
      if (err) throw err;
      setProductos(prev => prev.filter(p => p.id !== id));
      return { success: true };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al eliminar producto';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  return {
    productos,
    loading,
    error,
    fetchProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
  };
};

/**
 * Hook para manejar ventas
 */
export const useVentas = () => {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchVentas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('ventas')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (err) throw err;
      setVentas(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar ventas');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const registrarVenta = useCallback(async (venta: Omit<Venta, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase
        .from('ventas')
        .insert([venta])
        .select()
        .single();
      
      if (err) throw err;
      setVentas(prev => [data, ...prev]);
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al registrar venta';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  const obtenerVentasPorPeriodo = useCallback(async (inicio: Date, fin: Date) => {
    try {
      const { data, error: err } = await supabase
        .from('ventas')
        .select('*')
        .gte('created_at', inicio.toISOString())
        .lte('created_at', fin.toISOString())
        .order('created_at', { ascending: false });
      
      if (err) throw err;
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al obtener ventas';
      return { success: false, error: message };
    }
  }, [supabase]);

  useEffect(() => {
    fetchVentas();
  }, [fetchVentas]);

  return {
    ventas,
    loading,
    error,
    fetchVentas,
    registrarVenta,
    obtenerVentasPorPeriodo,
  };
};

/**
 * Hook para manejar clientes
 */
export const useClientes = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchClientes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('clientes')
        .select('*')
        .order('nombre');
      
      if (err) throw err;
      setClientes(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const crearCliente = useCallback(async (cliente: Omit<Cliente, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: err } = await supabase
        .from('clientes')
        .insert([cliente])
        .select()
        .single();
      
      if (err) throw err;
      setClientes(prev => [...prev, data]);
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al crear cliente';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  const actualizarCliente = useCallback(async (id: string, updates: Partial<Cliente>) => {
    try {
      const { data, error: err } = await supabase
        .from('clientes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (err) throw err;
      setClientes(prev => prev.map(c => c.id === id ? data : c));
      return { success: true, data };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al actualizar cliente';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  const eliminarCliente = useCallback(async (id: string) => {
    try {
      const { error: err } = await supabase
        .from('clientes')
        .delete()
        .eq('id', id);
      
      if (err) throw err;
      setClientes(prev => prev.filter(c => c.id !== id));
      return { success: true };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Error al eliminar cliente';
      setError(message);
      return { success: false, error: message };
    }
  }, [supabase]);

  useEffect(() => {
    fetchClientes();
  }, [fetchClientes]);

  return {
    clientes,
    loading,
    error,
    fetchClientes,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
  };
};
