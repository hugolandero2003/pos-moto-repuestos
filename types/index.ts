// Tipos del Producto
export interface Producto {
  id: string;
  nombre: string;
  descripcion?: string;
  precio_venta: number;
  precio_compra?: number;
  stock: number;
  imagen_url?: string;
  sku?: string;
  categoria?: string;
  created_at: string;
  updated_at: string;
}

// Tipos del Carrito
export interface CartItem {
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen_url?: string;
  subtotal: number;
}

export interface Carrito {
  items: CartItem[];
  total: number;
  cantidad_items: number;
}

// Tipos del Cliente
export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  direccion?: string;
  ciudad?: string;
  documento?: string;
  documento_tipo?: 'CC' | 'NIT' | 'PASAPORTE' | 'CE';
  created_at: string;
  updated_at: string;
}

// Tipos de Venta
export interface Venta {
  id: string;
  cliente_id?: string;
  productos_vendidos: {
    id: string;
    nombre: string;
    precio: number;
    cantidad: number;
    subtotal: number;
  }[];
  subtotal: number;
  impuesto?: number;
  descuento?: number;
  total: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia' | 'otro';
  estado: 'completada' | 'pendiente' | 'cancelada';
  referencia_pago?: string;
  vendedor_id?: string;
  sucursal_id?: string;
  notas?: string;
  created_at: string;
  updated_at: string;
}

// Tipos de Usuario
export type UserRole = 'admin' | 'vendedor' | 'gerente' | 'operario';

export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  sucursal_id?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos de Sucursal (para futuro)
export interface Sucursal {
  id: string;
  nombre: string;
  direccion: string;
  telefono: string;
  ciudad: string;
  activo: boolean;
  created_at: string;
}

// Tipos de Auditoría
export interface AuditoriaLog {
  id: string;
  usuario_id: string;
  tabla: string;
  registro_id: string;
  accion: 'crear' | 'actualizar' | 'eliminar';
  datos_anteriores?: any;
  datos_nuevos?: any;
  created_at: string;
}

// Tipos de Respuesta API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Tipos de Formularios
export interface FormClienteData {
  nombre: string;
  email: string;
  telefono: string;
  documento?: string;
  documento_tipo?: 'CC' | 'NIT' | 'PASAPORTE' | 'CE';
  direccion?: string;
  ciudad?: string;
}

export interface FormProductoData {
  nombre: string;
  descripcion?: string;
  precio_venta: number;
  precio_compra?: number;
  stock: number;
  sku?: string;
  categoria?: string;
  imagen_url?: string;
}

// Tipos de Reportes
export interface ReporteVentas {
  periodo: {
    inicio: Date;
    fin: Date;
  };
  total_ventas: number;
  cantidad_transacciones: number;
  ticket_promedio: number;
  producto_mas_vendido?: {
    nombre: string;
    cantidad: number;
    ingresos: number;
  };
  producto_menos_vendido?: {
    nombre: string;
    cantidad: number;
  };
  metodos_pago: {
    [key: string]: {
      cantidad: number;
      total: number;
    };
  };
}
