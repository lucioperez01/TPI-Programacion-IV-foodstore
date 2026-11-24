"""Script para verificar login manualmente"""
from app.core.database import motor
from app.modules.usuarios.models import Usuario
from app.core.seguridad import verificar_contrasena
from sqlmodel import Session, select

def verificar_login():
    """Verifica si las credenciales funcionan"""
    
    # Credenciales del seed
    credenciales = [
        ("admin", "admin123"),
        ("cliente", "cliente123")
    ]
    
    print("=== Verificando usuarios y contraseñas ===\n")
    
    with Session(motor) as session:
        for username, password in credenciales:
            # Buscar usuario
            stmt = select(Usuario).where(Usuario.username == username)
            usuario = session.exec(stmt).first()
            
            if not usuario:
                print(f"❌ Usuario '{username}' NO existe en la base de datos")
                continue
            
            print(f"✓ Usuario '{username}' encontrado")
            print(f"  - Email: {usuario.email}")
            print(f"  - Rol: {usuario.role}")
            print(f"  - Activo: {not usuario.disabled}")
            print(f"  - Hash almacenado: {usuario.hashed_password[:50]}...")
            
            # Verificar contraseña
            es_valida = verificar_contrasena(password, usuario.hashed_password)
            
            if es_valida:
                print(f"  ✓ Contraseña '{password}' es CORRECTA")
            else:
                print(f"  ❌ Contraseña '{password}' es INCORRECTA")
            
            print()

if __name__ == "__main__":
    verificar_login()
