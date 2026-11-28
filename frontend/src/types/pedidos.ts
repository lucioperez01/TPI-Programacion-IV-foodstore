export type EstadoPedido = 'PENDIENTE' | 'EN_PREPARACION' | 'ENTREGADO' | 'CANCELADO'
export type FormaPago = 'EFECTIVO' | 'TRANSFERENCIA'

export interface DetallePedido {
  id: number
  producto_id: number
  cantidad: number
  nombre_producto: string
  precio_unitario: number
  subtotal: number
}

export interface Pedido {
  id: number
  usuario_id: number
  estado: EstadoPedido
  forma_pago: FormaPago
  direccion_entrega: string
  notas?: string
  total: number
  created_at: string
  updated_at: string
  items: DetallePedido[]
}

export interface ItemPedido {
  producto_id: number
  cantidad: number
}

export interface DatosCrearPedido {
  forma_pago: FormaPago
  direccion_entrega: string
  notas?: string
  items: ItemPedido[]
}

export interface RespuestaPaginada<T> {
  total: number
  items: T[]
}

export interface ResumenPedidos {
  pedidos_hoy: number
  pendientes: number
  en_preparacion: number
  entregados: number
  cancelados: number
  ingresos_entregados: number
}