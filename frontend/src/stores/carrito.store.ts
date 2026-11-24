import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Producto } from '@/types/catalogo'

interface ItemCarrito {
  producto: Producto
  cantidad: number
}

interface EstadoCarrito {
  items: ItemCarrito[]
  agregarItem: (producto: Producto, cantidad?: number) => void
  removerItem: (productoId: number) => void
  actualizarCantidad: (productoId: number, cantidad: number) => void
  vaciarCarrito: () => void
  obtenerTotal: () => number
}

export const useCarritoStore = create<EstadoCarrito>()(
  persist(
    (set, get) => ({
      items: [],
      
      agregarItem: (producto, cantidad = 1) => {
        const items = get().items
        const existente = items.find(item => item.producto.id === producto.id)
        
        if (existente) {
          // Si ya existe, actualizar cantidad
          set({
            items: items.map(item =>
              item.producto.id === producto.id
                ? { ...item, cantidad: item.cantidad + cantidad }
                : item
            ),
          })
        } else {
          // Si no existe, agregar nuevo
          set({ items: [...items, { producto, cantidad }] })
        }
      },
      
      removerItem: (productoId) => {
        set({ items: get().items.filter(item => item.producto.id !== productoId) })
      },
      
      actualizarCantidad: (productoId, cantidad) => {
        if (cantidad <= 0) {
          get().removerItem(productoId)
          return
        }
        
        set({
          items: get().items.map(item =>
            item.producto.id === productoId ? { ...item, cantidad } : item
          ),
        })
      },
      
      vaciarCarrito: () => set({ items: [] }),
      
      obtenerTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.producto.precio_base * item.cantidad,
          0
        )
      },
    }),
    {
      name: 'cart-storage', // clave en localStorage
    }
  )
)