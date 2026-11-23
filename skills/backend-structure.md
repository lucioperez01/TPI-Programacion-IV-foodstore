---
name: backend-structure
description: "Trigger: backend structure, FastAPI project, modular architecture, create backend. Set up Food Store backend with domain modules, core infrastructure, and configuration."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Backend Structure

Set up FastAPI backend with domain-driven modular architecture for Food Store TPI.

## Activation Contract

Create or verify backend structure when:
- Starting backend development
- Adding new domain module
- Reviewing project organization

## Hard Rules

- Use domain modules under `app/modules/`, one package per domain (auth, usuarios, categorias, productos, pedidos)
- Keep core infrastructure under `app/core/` (config, database, security, deps, unit_of_work, base_repository)
- Each domain module follows layer chain: router.py, service.py, unit_of_work.py, repository.py, models.py, schemas.py
- Auth and usuarios modules may omit unit_of_work.py and repository.py (use security project style)
- All API endpoints under `/api/v1` prefix
- CORS with credentials enabled, origin from FRONTEND_ORIGIN env var
- Configuration via pydantic-settings reading from .env
- Fix dependency versions in requirements.txt (passlib[bcrypt]==1.7.4, bcrypt==4.0.1)
- Seed loads admin user, categories, and products idempotently

## Decision Gates

| Need | Action |
|------|--------|
| New domain module | Create package under app/modules/{domain}/ with full layer chain |
| Shared infrastructure | Place in app/core/ (config, database, security, deps, uow, repository) |
| Environment config | Add to Settings class in core/config.py, document in .env.example |

## Execution Steps

1. Create directory structure:
   ```
   backend/
   ├── app/
   │   ├── main.py
   │   ├── core/
   │   │   ├── config.py
   │   │   ├── database.py
   │   │   ├── security.py
   │   │   ├── deps.py
   │   │   ├── unit_of_work.py
   │   │   └── base_repository.py
   │   ├── modules/
   │   │   ├── auth/
   │   │   │   ├── router.py
   │   │   │   ├── service.py
   │   │   │   └── schemas.py
   │   │   ├── usuarios/
   │   │   │   ├── models.py
   │   │   │   ├── schemas.py
   │   │   │   ├── repository.py
   │   │   │   ├── unit_of_work.py
   │   │   │   ├── service.py
   │   │   │   └── router.py
   │   │   ├── categorias/
   │   │   ├── productos/
   │   │   └── pedidos/
   │   └── db/
   │       └── seed.py
   ├── requirements.txt
   ├── .env
   └── .env.example
   ```

2. Configure main.py:
   - Create FastAPI app instance
   - Add CORS middleware with credentials=True, allow_origins=[FRONTEND_ORIGIN]
   - Include routers with prefix="/api/v1"
   - Call create_all_tables() on startup

3. Configure core/config.py:
   - Use pydantic-settings BaseSettings
   - Fields: DATABASE_URL, SECRET_KEY, ALGORITHM (default HS256), ACCESS_TOKEN_EXPIRE_MINUTES (default 30), FRONTEND_ORIGIN

4. Configure core/database.py:
   - Create engine from DATABASE_URL
   - Create session_factory with sessionmaker
   - Define create_all_tables() that calls SQLModel.metadata.create_all(engine)

5. Create requirements.txt with fixed versions:
   ```
   fastapi[standard]>=0.115.0
   sqlmodel>=0.0.22
   psycopg2-binary==2.9.*
   python-jose[cryptography]==3.5.0
   passlib[bcrypt]==1.7.4
   bcrypt==4.0.1
   pydantic-settings>=2.0.0
   python-multipart==0.0.20
   ```

6. Create .env.example:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/foodstore
   SECRET_KEY=your-secret-key-change-in-production
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   FRONTEND_ORIGIN=http://localhost:5173
   ```

## Output Contract

Return:
- Directory structure created
- main.py with CORS and router registration
- core/config.py with pydantic-settings
- core/database.py with engine and session factory
- requirements.txt with fixed versions
- .env.example with all variables

## References

- Food Store UML diagram (entities and relationships)
- Backend specification (architecture layers, components, modules)
