"""
Script de seed para inicializar la base de datos con datos de prueba.
Ejecutar con: python -m app.db.seed
"""
from sqlmodel import Session, select
from app.core.database import motor, crear_tablas
from app.core.seguridad import hash_contrasena
from app.modules.usuarios.models import Usuario
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto


def crear_admin():
    """Crear usuario administrador si no existe."""
    with Session(motor) as sesion:
        # Verificar si ya existe
        sentencia = select(Usuario).where(Usuario.username == "admin")
        admin_existente = sesion.exec(sentencia).first()
        
        if admin_existente:
            print("✓ Usuario admin ya existe")
            return admin_existente
        
        # Crear admin
        admin = Usuario(
            username="admin",
            email="admin@foodstore.com",
            full_name="Administrador",
            hashed_password=hash_contrasena("admin123"),
            role="admin",
            disabled=False
        )
        sesion.add(admin)
        sesion.commit()
        sesion.refresh(admin)
        print("✓ Usuario admin creado (admin / admin123)")
        return admin


def crear_usuario_cliente():
    """Crear usuario cliente de prueba si no existe."""
    with Session(motor) as sesion:
        # Verificar si ya existe
        sentencia = select(Usuario).where(Usuario.username == "cliente")
        cliente_existente = sesion.exec(sentencia).first()
        
        if cliente_existente:
            print("✓ Usuario cliente ya existe")
            return cliente_existente
        
        # Crear cliente
        cliente = Usuario(
            username="cliente",
            email="cliente@foodstore.com",
            full_name="Cliente de Prueba",
            hashed_password=hash_contrasena("cliente123"),
            role="user",
            disabled=False
        )
        sesion.add(cliente)
        sesion.commit()
        sesion.refresh(cliente)
        print("✓ Usuario cliente creado (cliente / cliente123)")
        return cliente


def crear_categorias():
    """Crear categorías de ejemplo si no existen."""
    with Session(motor) as sesion:
        categorias_data = [
            {"nombre": "Pizzas", "descripcion": "Pizzas artesanales"},
            {"nombre": "Hamburguesas", "descripcion": "Hamburguesas gourmet"},
            {"nombre": "Bebidas", "descripcion": "Bebidas frías y calientes"},
            {"nombre": "Postres", "descripcion": "Postres caseros"},
        ]
        
        categorias_creadas = []
        
        for data in categorias_data:
            # Verificar si ya existe
            sentencia = select(Categoria).where(Categoria.nombre == data["nombre"])
            categoria_existente = sesion.exec(sentencia).first()
            
            if categoria_existente:
                print(f"✓ Categoría '{data['nombre']}' ya existe")
                categorias_creadas.append(categoria_existente)
                continue
            
            # Crear categoría
            categoria = Categoria(
                nombre=data["nombre"],
                descripcion=data["descripcion"],
                activo=True
            )
            sesion.add(categoria)
            sesion.commit()
            sesion.refresh(categoria)
            print(f"✓ Categoría '{data['nombre']}' creada")
            categorias_creadas.append(categoria)
        
        return categorias_creadas


def crear_productos(categorias: list[Categoria]):
    """Crear productos de ejemplo si no existen."""
    with Session(motor) as sesion:
        # Mapear categorías por nombre para fácil acceso
        categorias_map = {c.nombre: c for c in categorias}
        
        productos_data = [
            {
                "categoria": "Pizzas",
                "nombre": "Pizza Margherita",
                "descripcion": "Salsa de tomate, mozzarella, albahaca fresca",
                "precio_base": 1200.0,
                "stock": 50,
                "imagen_url": "https://example.com/pizza-margherita.jpg"
            },
            {
                "categoria": "Pizzas",
                "nombre": "Pizza Pepperoni",
                "descripcion": "Salsa de tomate, mozzarella, pepperoni",
                "precio_base": 1400.0,
                "stock": 40,
                "imagen_url": "https://example.com/pizza-pepperoni.jpg"
            },
            {
                "categoria": "Pizzas",
                "nombre": "Pizza Cuatro Quesos",
                "descripcion": "Mozzarella, gorgonzola, parmesano, provolone",
                "precio_base": 1600.0,
                "stock": 30,
                "imagen_url": "https://example.com/pizza-cuatro-quesos.jpg"
            },
            {
                "categoria": "Hamburguesas",
                "nombre": "Hamburguesa Clásica",
                "descripcion": "Carne 150g, lechuga, tomate, cebolla, queso cheddar",
                "precio_base": 900.0,
                "stock": 60,
                "imagen_url": "https://example.com/hamburguesa-clasica.jpg"
            },
            {
                "categoria": "Hamburguesas",
                "nombre": "Hamburguesa BBQ",
                "descripcion": "Carne 150g, bacon, cebolla caramelizada, salsa BBQ",
                "precio_base": 1100.0,
                "stock": 45,
                "imagen_url": "https://example.com/hamburguesa-bbq.jpg"
            },
            {
                "categoria": "Hamburguesas",
                "nombre": "Hamburguesa Vegetariana",
                "descripcion": "Medallón de lentejas, lechuga, tomate, salsa especial",
                "precio_base": 950.0,
                "stock": 25,
                "imagen_url": "https://example.com/hamburguesa-vegetariana.jpg"
            },
            {
                "categoria": "Bebidas",
                "nombre": "Coca-Cola 500ml",
                "descripcion": "Gaseosa Coca-Cola",
                "precio_base": 250.0,
                "stock": 100,
                "imagen_url": "https://example.com/coca-cola.jpg"
            },
            {
                "categoria": "Bebidas",
                "nombre": "Agua Mineral 500ml",
                "descripcion": "Agua mineral sin gas",
                "precio_base": 150.0,
                "stock": 80,
                "imagen_url": "https://example.com/agua-mineral.jpg"
            },
            {
                "categoria": "Bebidas",
                "nombre": "Cerveza Artesanal",
                "descripcion": "Cerveza artesanal IPA 500ml",
                "precio_base": 450.0,
                "stock": 40,
                "imagen_url": "https://example.com/cerveza-artesanal.jpg"
            },
            {
                "categoria": "Postres",
                "nombre": "Tiramisú",
                "descripcion": "Postre italiano con café y mascarpone",
                "precio_base": 600.0,
                "stock": 20,
                "imagen_url": "https://example.com/tiramisu.jpg"
            },
            {
                "categoria": "Postres",
                "nombre": "Brownie con Helado",
                "descripcion": "Brownie de chocolate con helado de vainilla",
                "precio_base": 550.0,
                "stock": 25,
                "imagen_url": "https://example.com/brownie.jpg"
            },
            {
                "categoria": "Postres",
                "nombre": "Cheesecake",
                "descripcion": "Cheesecake de frutos rojos",
                "precio_base": 650.0,
                "stock": 15,
                "imagen_url": "https://example.com/cheesecake.jpg"
            },
        ]
        
        for data in productos_data:
            # Verificar si ya existe
            sentencia = select(Producto).where(Producto.nombre == data["nombre"])
            producto_existente = sesion.exec(sentencia).first()
            
            if producto_existente:
                print(f"✓ Producto '{data['nombre']}' ya existe")
                continue
            
            # Obtener categoría
            categoria = categorias_map.get(data["categoria"])
            if not categoria:
                print(f"✗ Categoría '{data['categoria']}' no encontrada")
                continue
            
            # Crear producto
            producto = Producto(
                categoria_id=categoria.id,
                nombre=data["nombre"],
                descripcion=data["descripcion"],
                precio_base=data["precio_base"],
                stock=data["stock"],
                disponible=True,
                activo=True,
                imagen_url=data["imagen_url"]
            )
            sesion.add(producto)
            print(f"✓ Producto '{data['nombre']}' creado")
        
        sesion.commit()
        print("✓ Todos los productos creados")


def ejecutar_seed():
    """Ejecutar el script de seed completo."""
    print("\n=== Iniciando seed de base de datos ===\n")
    
    # Crear tablas
    print("Creando tablas...")
    crear_tablas()
    print("✓ Tablas creadas\n")
    
    # Crear usuarios
    print("Creando usuarios...")
    admin = crear_admin()
    cliente = crear_usuario_cliente()
    print()
    
    # Crear categorías
    print("Creando categorías...")
    categorias = crear_categorias()
    print()
    
    # Crear productos
    print("Creando productos...")
    crear_productos(categorias)
    print()
    
    print("=== Seed completado exitosamente ===\n")
    print("Credenciales de prueba:")
    print("  Admin: admin / admin123")
    print("  Cliente: cliente / cliente123\n")


if __name__ == "__main__":
    ejecutar_seed()
