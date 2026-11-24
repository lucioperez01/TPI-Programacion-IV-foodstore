import { useCarritoStore } from '@/stores/carrito.store'

export function useCarrito() {
  const { items, obtenerTotal } = useCarritoStore()

  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0)
  const total = obtenerTotal()

  return {
    items,
    totalItems,
    total,
  }
}
