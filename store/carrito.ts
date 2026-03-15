import { atom } from 'jotai';
import { CartItem, Carrito } from '@/types';

// Estados del carrito
export const carritoAtom = atom<Carrito>({
  items: [],
  total: 0,
  cantidad_items: 0,
});

// Derivados útiles
export const carritoItemsAtom = atom(
  (get) => get(carritoAtom).items,
  (get, set, items: CartItem[]) => {
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    set(carritoAtom, {
      items,
      total: parseFloat(total.toFixed(2)),
      cantidad_items: items.length,
    });
  }
);

export const carritoTotalAtom = atom(
  (get) => get(carritoAtom).total
);

export const carritoCantidasAtom = atom(
  (get) => get(carritoAtom).cantidad_items
);

// Acciones
export const agregarAlCarritoAtom = atom(
  null,
  (get, set, item: CartItem) => {
    const carrito = get(carritoAtom);
    const itemExistente = carrito.items.find(
      (i) => i.productoId === item.productoId
    );

    let nuevoItems: CartItem[];
    if (itemExistente) {
      nuevoItems = carrito.items.map((i) =>
        i.productoId === item.productoId
          ? {
              ...i,
              cantidad: i.cantidad + item.cantidad,
              subtotal: (i.cantidad + item.cantidad) * i.precio,
            }
          : i
      );
    } else {
      nuevoItems = [...carrito.items, item];
    }

    const total = nuevoItems.reduce((sum, i) => sum + i.subtotal, 0);
    set(carritoAtom, {
      items: nuevoItems,
      total: parseFloat(total.toFixed(2)),
      cantidad_items: nuevoItems.length,
    });
  }
);

export const eliminarDelCarritoAtom = atom(
  null,
  (get, set, productoId: string) => {
    const carrito = get(carritoAtom);
    const nuevoItems = carrito.items.filter(
      (i) => i.productoId !== productoId
    );
    const total = nuevoItems.reduce((sum, i) => sum + i.subtotal, 0);

    set(carritoAtom, {
      items: nuevoItems,
      total: parseFloat(total.toFixed(2)),
      cantidad_items: nuevoItems.length,
    });
  }
);

export const actualizarCantidadAtom = atom(
  null,
  (get, set, productoId: string, cantidad: number) => {
    const carrito = get(carritoAtom);
    if (cantidad <= 0) {
      set(eliminarDelCarritoAtom, productoId);
      return;
    }

    const nuevoItems = carrito.items.map((i) =>
      i.productoId === productoId
        ? {
            ...i,
            cantidad,
            subtotal: cantidad * i.precio,
          }
        : i
    );

    const total = nuevoItems.reduce((sum, i) => sum + i.subtotal, 0);
    set(carritoAtom, {
      items: nuevoItems,
      total: parseFloat(total.toFixed(2)),
      cantidad_items: nuevoItems.length,
    });
  }
);

export const limpiarCarritoAtom = atom(
  null,
  (_, set) => {
    set(carritoAtom, {
      items: [],
      total: 0,
      cantidad_items: 0,
    });
  }
);
