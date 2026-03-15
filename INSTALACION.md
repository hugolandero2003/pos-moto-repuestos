# 🏍️ MotoPOS - Sistema POS Moderno

Sistema de Punto de Venta (POS) completo y moderno para gestión de inventario y ventas de repuestos de motocicletas.

## ✨ Características Implementadas

### ✅ Fase 1: MVP Funcional
- **Catálogo Público** - Tienda online mejorada con filtrado en tiempo real
- **Carrito de Compras** - Persistente con Jotai, operaciones en cliente
- **Sistema de Checkout** - Registro de clientes nuevos, selección de métodos de pago
- **Gestión de Ventas Automática** - Actualización de stock en tiempo real
- **Historial de Clientes** - Base de datos integrada con Supabase

### 🎨 UI/UX Mejorado
- Componentes reutilizables con TypeScript
- Animaciones fluidas con Framer Motion
- Formularios validados con Zod + React Hook Form
- Notificaciones con Sonner Toast
- Diseño responsive mobile-first

### 📊 Dashboard Admin Mejorado
- **3 Secciones Principales:**
  - Inventario: CRUD de productos con upload de imágenes
  - Ventas: Análisis de ingresos, ticket promedio, alertas de stock bajo
  - Clientes: Base de datos de clientes con historial

### 🔐 Seguridad
- Autenticación con Supabase Auth
- Validación en cliente y servidor
- Formularios seguros con CSRF protection

## 📦 Stack Tecnológico

```json
{
  "nextjs": "16.1.6",
  "react": "19.2.3",
  "typescript": "^5",
  "tailwindcss": "^4",
  "supabase": "^2.99.1",
  "jotai": "^2.6.0",
  "framer-motion": "^12.36.0",
  "react-hook-form": "^7.50.0",
  "zod": "^3.22.0",
  "recharts": "^2.10.0",
  "sonner": "^1.3.0"
}
```

## 🚀 Instalación y Setup

### 1. Clonar y instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crear archivo `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_supabase
```

### 3. Crear tablas en Supabase
```sql
-- Tabla de Productos
CREATE TABLE productos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  precio_venta DECIMAL(10,2) NOT NULL,
  precio_compra DECIMAL(10,2),
  stock INTEGER NOT NULL DEFAULT 0,
  imagen_url TEXT,
  sku VARCHAR(50),
  categoria VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Clientes
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  telefono VARCHAR(20) NOT NULL,
  documento VARCHAR(50),
  documento_tipo VARCHAR(20),
  direccion TEXT,
  ciudad VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Ventas
CREATE TABLE ventas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente_id UUID REFERENCES clientes(id),
  productos_vendidos JSONB NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  impuesto DECIMAL(10,2),
  descuento DECIMAL(10,2),
  total DECIMAL(10,2) NOT NULL,
  metodo_pago VARCHAR(20) NOT NULL,
  estado VARCHAR(20) DEFAULT 'completada',
  referencia_pago VARCHAR(100),
  vendedor_id UUID,
  sucursal_id UUID,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para mejor rendimiento
CREATE INDEX idx_productos_nombre ON productos(nombre);
CREATE INDEX idx_productos_stock ON productos(stock);
CREATE INDEX idx_clientes_email ON clientes(email);
CREATE INDEX idx_ventas_cliente ON ventas(cliente_id);
CREATE INDEX idx_ventas_fecha ON ventas(created_at);
```

### 4. Iniciar servidor de desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
pos-moto-repuestos/
├── app/
│   ├── (admin)/
│   │   └── dashboard/        # Dashboard administrativo
│   ├── (public)/
│   │   ├── page.tsx          # Catálogo público
│   │   └── checkout/         # Página de checkout
│   ├── api/
│   │   └── checkout/         # API de procesamiento
│   ├── auth/                 # Página de autenticación
│   └── layout.tsx            # Layout principal
├── components/
│   ├── common/               # Componentes reutilizables
│   ├── dashboard/            # Componentes del dashboard
│   └── forms/                # Formularios
├── lib/
│   ├── hooks/                # Custom hooks (useProductos, useVentas, useClientes)
│   ├── validations/          # Esquemas Zod
│   ├── utils/                # Utilidades
│   └── supabase.ts           # Cliente Supabase
├── store/
│   └── carrito.ts            # Estado global del carrito (Jotai)
├── types/
│   └── index.ts              # Tipos TypeScript
└── public/                   # Archivos estáticos
```

## 🎯 Flujos Principales

### Flujo de Cliente
1. Accede al catálogo en `/`
2. Busca y filtra productos
3. Agrega productos al carrito
4. Va a checkout en `/checkout`
5. Completa datos (cliente nuevo o existente)
6. Selecciona método de pago
7. Confirma venta
8. Sistema actualiza stock automáticamente

### Flujo de Admin
1. Accede a `/dashboard` después de autenticarse
2. **Tab Inventario:**
   - Crea, edita o elimina productos
   - Sube imágenes
   - Ve alertas de stock bajo
3. **Tab Ventas:**
   - Ve historial de todas las ventas
   - Consulta KPIs (ingresos, ticket promedio, etc.)
   - Exporta reportes a Excel
4. **Tab Clientes:**
   - Ve todos los clientes registrados
   - Búsqueda por nombre o email

## 🔌 APIs Disponibles

### POST `/api/checkout`
Procesa una venta

**Request:**
```json
{
  "cliente_id": "uuid",
  "cliente_nuevo": {
    "nombre": "string",
    "email": "string",
    "telefono": "string"
  },
  "items": [
    {
      "id": "uuid",
      "nombre": "string",
      "cantidad": "number",
      "precio": "number",
      "subtotal": "number"
    }
  ],
  "subtotal": "number",
  "impuesto": "number",
  "descuento": "number",
  "total": "number",
  "metodo_pago": "efectivo|tarjeta|transferencia|otro",
  "notas": "string"
}
```

## 📈 Roadmap Futuro

### Fase 2: Analytics Avanzado
- [ ] Gráficas con Recharts
- [ ] Reportes detallados por periodo
- [ ] Análisis de productos top vendidos
- [ ] Pronósticos de demanda

### Fase 3: Integraciones
- [ ] Métodos de pago (Stripe, Wompi)
- [ ] Códigos QR/Códigos de barras
- [ ] Sincronización con redes sociales
- [ ] Notificaciones por email/SMS

### Fase 4: Escalabilidad
- [ ] Sistema multi-sucursal
- [ ] Roles y permisos avanzados
- [ ] Auditoría y logging
- [ ] Mobile app (React Native)

## 🛠️ Mantenimiento

### Agregar un nuevo producto
```typescript
import { useProductos } from '@/lib/hooks';

const { crearProducto } = useProductos();

await crearProducto({
  nombre: 'Kit de arrastre',
  precio_venta: 85000,
  stock: 10,
  imagen_url: 'https://...',
  descripcion: 'Kit de arrastre de alta resistencia'
});
```

### Crear un cliente
```typescript
import { useClientes } from '@/lib/hooks';

const { crearCliente } = useClientes();

await crearCliente({
  nombre: 'Juan Pérez',
  email: 'juan@example.com',
  telefono: '+57 300 123 4567',
  ciudad: 'Barranquilla'
});
```

## 🐛 Troubleshooting

### Las imágenes no se cargan
- Verificar que el bucket `productos` existe en Supabase Storage
- Revisar permisos de acceso público
- Comprobar URL en variables de entorno

### Las variables de entorno no funcionan
- Renombrar `.env.local` a `.env.local`
- Reiniciar servidor con `npm run dev`
- Verificar que `NEXT_PUBLIC_` está al inicio del nombre

### Errores de tipo con TypeScript
- Ejecutar `npm install` nuevamente
- Limpiar cache con `rm -rf .next node_modules`
- Reinstalar con `npm install`

## 📝 Licencia

Proyecto de código abierto para uso educativo y comercial.

## 👨‍💻 Autor

Desarrollado con ❤️ para optimizar la gestión de ventas de repuestos.

---

**¿Dudas o sugerencias?** Abre un issue en el repositorio.
