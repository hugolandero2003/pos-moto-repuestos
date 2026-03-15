import { z } from 'zod';

// Validación de Producto
export const productoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').max(100),
  descripcion: z.string().optional(),
  precio_venta: z.number().positive('El precio debe ser positivo'),
  precio_compra: z.number().positive().optional(),
  stock: z.number().int().nonnegative('El stock no puede ser negativo'),
  sku: z.string().optional(),
  categoria: z.string().optional(),
  imagen_url: z.string().url().optional().or(z.literal('')),
});

export type ProductoFormData = z.infer<typeof productoSchema>;

// Validación de Cliente
export const clienteSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  email: z.string().email('Email inválido'),
  telefono: z.string().regex(/^\+?[\d\s-()]{10,}$/, 'Teléfono inválido'),
  documento: z.string().optional(),
  documento_tipo: z.enum(['CC', 'NIT', 'PASAPORTE', 'CE']).optional(),
  direccion: z.string().optional(),
  ciudad: z.string().optional(),
});

export type ClienteFormData = z.infer<typeof clienteSchema>;

// Validación de Venta/Checkout
export const checkoutSchema = z.object({
  cliente_id: z.string().optional(),
  cliente_nuevo: clienteSchema.optional(),
  metodo_pago: z.enum(['efectivo', 'tarjeta', 'transferencia', 'otro']),
  descuento: z.number().nonnegative().optional().default(0),
  notas: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

// Validación de Carrito
export const carritoSchema = z.object({
  items: z.array(
    z.object({
      productoId: z.string(),
      nombre: z.string(),
      precio: z.number().positive(),
      cantidad: z.number().int().positive(),
      imagen_url: z.string().optional(),
      subtotal: z.number().positive(),
    })
  ),
  total: z.number().nonnegative(),
  cantidad_items: z.number().nonnegative(),
});

// Validación de Usuario (Admin)
export const usuarioSchema = z.object({
  email: z.string().email(),
  nombre: z.string().min(2),
  rol: z.enum(['admin', 'vendedor', 'gerente', 'operario']),
  sucursal_id: z.string().optional(),
});

export type UsuarioFormData = z.infer<typeof usuarioSchema>;
