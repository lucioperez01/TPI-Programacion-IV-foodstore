from fastapi import APIRouter, Depends, HTTPException, status, Query
from .service import ServicioPedido
from .unit_of_work import UnitOfWorkPedido
from .schemas import PedidoCrear, PedidoLeer, CambioEstadoPedido, ResumenPedidos, RespuestaPaginadaPedidos
from app.core.deps import obtener_usuario_activo, requerir_roles
from app.modules.usuarios.models import Usuario


router = APIRouter()


def obtener_servicio_pedido() -> ServicioPedido:
    """Dependency para obtener el servicio de pedidos."""
    uow = UnitOfWorkPedido()
    return ServicioPedido(uow)


@router.post(
    "/",
    response_model=PedidoLeer,
    status_code=status.HTTP_201_CREATED
)
def crear_pedido(
    datos: PedidoCrear,
    servicio: ServicioPedido = Depends(obtener_servicio_pedido),
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
):
    """
    Crear un nuevo pedido.
    
    - Requiere: autenticación
    - Retorna: pedido creado
    - Errores: 400 si no hay stock o producto no disponible, 404 si producto no existe
    """
    return servicio.crear(datos, usuario_actual)


@router.get(
    "/",
    response_model=RespuestaPaginadaPedidos
)
def listar_pedidos(
    estado: str | None = Query(None, description="Filtro por estado (solo admin)"),
    saltar: int = Query(0, ge=0, description="Número de registros a saltar"),
    limite: int = Query(20, ge=1, le=100, description="Número máximo de registros"),
    servicio: ServicioPedido = Depends(obtener_servicio_pedido),
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
):
    """
    Listar pedidos del usuario autenticado o todos los pedidos (admin).
    
    - Requiere: autenticación
    - Cliente: solo ve sus propios pedidos
    - Admin: ve todos los pedidos, puede filtrar por estado
    """
    es_admin = usuario_actual.role == "admin"
    
    if es_admin:
        # Admin puede ver todos los pedidos
        return servicio.listar_todos(estado=estado, saltar=saltar, limite=limite)
    else:
        # Cliente solo ve sus propios pedidos
        return servicio.listar_por_usuario(usuario_actual, saltar=saltar, limite=limite)


@router.get(
    "/resumen",
    response_model=ResumenPedidos,
    dependencies=[Depends(requerir_roles(["admin"]))]
)
def obtener_resumen(
    servicio: ServicioPedido = Depends(obtener_servicio_pedido)
):
    """
    Obtener resumen de pedidos (solo admin).
    
    - Requiere: rol admin
    - Retorna: conteo por estado y total de ventas
    """
    return servicio.obtener_resumen()


@router.get(
    "/{id}",
    response_model=PedidoLeer
)
def obtener_pedido(
    id: int,
    servicio: ServicioPedido = Depends(obtener_servicio_pedido),
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
):
    """
    Obtener un pedido por ID.
    
    - Requiere: autenticación
    - Cliente: solo puede ver sus propios pedidos
    - Admin: puede ver todos los pedidos
    - Errores: 404 si no existe, 403 si no tiene permiso
    """
    es_admin = usuario_actual.role == "admin"
    return servicio.obtener(id, usuario_actual, es_admin)


@router.patch(
    "/{id}/estado",
    response_model=PedidoLeer
)
def cambiar_estado_pedido(
    id: int,
    datos: CambioEstadoPedido,
    servicio: ServicioPedido = Depends(obtener_servicio_pedido),
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
):
    """
    Cambiar el estado de un pedido.
    
    - Requiere: autenticación
    - Cliente: solo puede cancelar sus propios pedidos desde PENDIENTE
    - Admin: puede cambiar cualquier pedido desde cualquier estado no terminal
    - Errores: 400 si transición inválida, 403 si no tiene permiso, 404 si no existe
    """
    es_admin = usuario_actual.role == "admin"
    return servicio.cambiar_estado(id, datos, usuario_actual, es_admin)


@router.patch(
    "/{id}/cancelar",
    response_model=PedidoLeer
)
def cancelar_pedido_cliente(
    id: int,
    servicio: ServicioPedido = Depends(obtener_servicio_pedido),
    usuario_actual: Usuario = Depends(obtener_usuario_activo)
):
    """
    Cancelar un pedido (solo el dueño, solo desde PENDIENTE).
    
    - Requiere: autenticación
    - Cliente: solo puede cancelar sus propios pedidos desde PENDIENTE
    - Errores: 400 si transición inválida, 403 si no tiene permiso, 404 si no existe
    """
    datos = CambioEstadoPedido(estado="CANCELADO")
    return servicio.cambiar_estado(id, datos, usuario_actual, es_admin=False)
