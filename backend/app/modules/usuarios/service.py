from fastapi import HTTPException, status
from .unit_of_work import UnitOfWorkUsuario
from .schemas import UsuarioCrear, UsuarioActualizar, UsuarioLeer


class ServicioUsuario:
    """Servicio para gestión de usuarios."""
    
    def __init__(self, uow: UnitOfWorkUsuario):
        self.uow = uow
    
    def obtener(self, id: int) -> UsuarioLeer:
        """
        Obtener un usuario por ID.
        
        Args:
            id: ID del usuario
        
        Returns:
            Usuario encontrado
        
        Raises:
            HTTPException 404: Si el usuario no existe
        """
        with self.uow as uow:
            usuario = uow.usuarios.obtener_por_id(id)
            
            if not usuario:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario no encontrado"
                )
            
            return UsuarioLeer(
                id=usuario.id,
                username=usuario.username,
                full_name=usuario.full_name,
                email=usuario.email,
                role=usuario.role,
                disabled=usuario.disabled,
                created_at=usuario.created_at
            )
    
    def buscar(
        self,
        username: str | None = None,
        role: str | None = None,
        saltar: int = 0,
        limite: int = 20
    ) -> dict:
        """
        Buscar usuarios con filtros y paginación.
        
        Args:
            username: Filtro por username (búsqueda parcial)
            role: Filtro por rol
            saltar: Número de registros a saltar
            limite: Número máximo de registros
        
        Returns:
            Diccionario con total y lista de usuarios
        """
        with self.uow as uow:
            usuarios, total = uow.usuarios.buscar(
                username=username,
                role=role,
                saltar=saltar,
                limite=limite
            )
            
            items = [
                UsuarioLeer(
                    id=u.id,
                    username=u.username,
                    full_name=u.full_name,
                    email=u.email,
                    role=u.role,
                    disabled=u.disabled,
                    created_at=u.created_at
                )
                for u in usuarios
            ]
            
            return {"total": total, "items": items}
    
    def activar(self, id: int) -> UsuarioLeer:
        """
        Activar un usuario.
        
        Args:
            id: ID del usuario a activar
        
        Returns:
            Usuario actualizado
        
        Raises:
            HTTPException 404: Si el usuario no existe
        """
        with self.uow as uow:
            usuario = uow.usuarios.obtener_por_id(id)
            
            if not usuario:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario no encontrado"
                )
            
            usuario.disabled = False
            uow.usuarios.agregar(usuario)
            
            return UsuarioLeer(
                id=usuario.id,
                username=usuario.username,
                full_name=usuario.full_name,
                email=usuario.email,
                role=usuario.role,
                disabled=usuario.disabled,
                created_at=usuario.created_at
            )
    
    def desactivar(self, id: int, usuario_actual_id: int) -> UsuarioLeer:
        """
        Desactivar un usuario.
        
        Args:
            id: ID del usuario a desactivar
            usuario_actual_id: ID del usuario que está realizando la acción
        
        Returns:
            Usuario actualizado
        
        Raises:
            HTTPException 404: Si el usuario no existe
            HTTPException 400: Si intenta desactivarse a sí mismo o al último admin
        """
        with self.uow as uow:
            usuario = uow.usuarios.obtener_por_id(id)
            
            if not usuario:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario no encontrado"
                )
            
            # Validación: no puede desactivarse a sí mismo
            if usuario.id == usuario_actual_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="No puedes desactivar tu propia cuenta"
                )
            
            # Validación: si es admin, verificar que no sea el último admin activo
            if usuario.role == "admin" and not usuario.disabled:
                admins_activos = uow.usuarios.contar_admins_activos()
                if admins_activos <= 1:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="No se puede desactivar al último administrador activo"
                    )
            
            usuario.disabled = True
            uow.usuarios.agregar(usuario)
            
            return UsuarioLeer(
                id=usuario.id,
                username=usuario.username,
                full_name=usuario.full_name,
                email=usuario.email,
                role=usuario.role,
                disabled=usuario.disabled,
                created_at=usuario.created_at
            )
