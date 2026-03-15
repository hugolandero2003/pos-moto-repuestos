import { createClient } from '@/lib/supabase';
import { Venta } from '@/types';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createClient();

    // Validar que el carrito no esté vacío
    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: 'El carrito está vacío' },
        { status: 400 }
      );
    }

    // Crear cliente si es nuevo
    let clienteId = body.cliente_id;
    if (body.cliente_nuevo) {
      const { data: nuevoCliente, error: errCliente } = await supabase
        .from('clientes')
        .insert([body.cliente_nuevo])
        .select()
        .single();

      if (errCliente) throw errCliente;
      clienteId = nuevoCliente.id;
    }

    // Crear venta
    const ventaData: Omit<Venta, 'id' | 'created_at' | 'updated_at'> = {
      cliente_id: clienteId,
      productos_vendidos: body.items,
      subtotal: body.subtotal,
      impuesto: body.impuesto,
      descuento: body.descuento || 0,
      total: body.total,
      metodo_pago: body.metodo_pago,
      estado: 'completada',
      referencia_pago: body.referencia_pago,
      notas: body.notas,
    };

    const { data: venta, error: errVenta } = await supabase
      .from('ventas')
      .insert([ventaData])
      .select()
      .single();

    if (errVenta) throw errVenta;

    // Actualizar stock de productos
    for (const item of body.items) {
      const { data: producto } = await supabase
        .from('productos')
        .select('stock')
        .eq('id', item.id)
        .single();

      if (producto) {
        await supabase
          .from('productos')
          .update({ stock: Math.max(0, producto.stock - item.cantidad) })
          .eq('id', item.id);
      }
    }

    return NextResponse.json({
      success: true,
      data: venta,
      message: 'Venta registrada correctamente',
    });
  } catch (error) {
    console.error('Error en checkout:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al procesar checkout' },
      { status: 500 }
    );
  }
}
