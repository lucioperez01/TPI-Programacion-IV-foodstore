---
name: jwt-cookie-auth
description: "Trigger: JWT authentication, cookie HttpOnly, login, logout, register, current user, role protection. Implement JWT in HttpOnly cookie with FastAPI dependencies for session and role validation."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# JWT Cookie Authentication

Implement JWT authentication using HttpOnly cookies with FastAPI dependencies for session and role protection.

## Activation Contract

Use when:
- Implementing login/register/logout endpoints
- Protecting routes with authentication
- Adding role-based access control
- Reading current user in endpoints

## Hard Rules

- JWT token travels in HttpOnly cookie named `access_token`
- Frontend NEVER reads or stores the token
- Cookie attributes: `httponly=True`, `samesite="lax"`, `secure=False` (True in production)
- Token expires in 30 minutes (configurable via ACCESS_TOKEN_EXPIRE_MINUTES)
- No refresh token mechanism
- Passwords hashed with bcrypt via passlib
- Dependencies: `get_current_user` (reads cookie), `get_current_active_user` (checks disabled), `require_role` (checks role)
- Auth and usuarios modules may use direct session injection (security project style)

## Decision Gates

| Need | Action |
|------|--------|
| Public endpoint | No dependency |
| Authenticated endpoint | Use `get_current_user` or `get_current_active_user` |
| Role-protected endpoint | Use `require_role(["admin"])` |
| Token generation | Use `create_access_token` in security.py |
| Cookie setting | Use `response.set_cookie()` with httponly=True |

## Configuration (core/config.py)

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_ORIGIN: str

settings = Settings()
```

## Security Module (core/security.py)

```python
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from .config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_access_token(token: str) -> dict:
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
```

## Dependencies (core/deps.py)

```python
from fastapi import Depends, HTTPException, status, Cookie
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session
from .database import session_factory
from .security import decode_access_token
from app.modules.usuarios.models import Usuario

def get_current_user(
    access_token: str | None = Cookie(None),
    session: Session = Depends(session_factory)
) -> Usuario:
    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    try:
        payload = decode_access_token(access_token)
        username: str = payload.get("sub")
        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = session.query(Usuario).filter(Usuario.username == username).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

def get_current_active_user(
    current_user: Usuario = Depends(get_current_user)
) -> Usuario:
    if current_user.disabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account disabled"
        )
    return current_user

def require_role(roles: list[str]):
    def role_checker(
        current_user: Usuario = Depends(get_current_active_user)
    ) -> Usuario:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions"
            )
        return current_user
    return role_checker
```

## Auth Schemas (modules/auth/schemas.py)

```python
from sqlmodel import SQLModel

class UserRegister(SQLModel):
    username: str
    email: str
    password: str
    full_name: str

class UserPublic(SQLModel):
    id: int
    username: str
    email: str
    full_name: str
    role: str

class TokenMessage(SQLModel):
    message: str
```

## Auth Service (modules/auth/service.py)

```python
from sqlmodel import Session
from fastapi import HTTPException, status
from .schemas import UserRegister, UserPublic
from app.modules.usuarios.models import Usuario
from app.core.security import hash_password, verify_password, create_access_token

class AuthService:
    def __init__(self, session: Session):
        self.session = session

    def register(self, data: UserRegister) -> UserPublic:
        # Check duplicate username
        existing = self.session.query(Usuario).filter(
            Usuario.username == data.username
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username already exists"
            )

        # Check duplicate email
        existing = self.session.query(Usuario).filter(
            Usuario.email == data.email
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already exists"
            )

        # Create user with hashed password
        user = Usuario(
            username=data.username,
            email=data.email,
            full_name=data.full_name,
            hashed_password=hash_password(data.password),
            role="user"
        )
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)

        return UserPublic.model_validate(user)

    def login(self, username: str, password: str) -> str:
        user = self.session.query(Usuario).filter(
            Usuario.username == username
        ).first()

        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password"
            )

        if user.disabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Account disabled"
            )

        return create_access_token({"sub": user.username})
```

## Auth Router (modules/auth/router.py)

```python
from fastapi import APIRouter, Depends, Response, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from .service import AuthService
from .schemas import UserRegister, UserPublic, TokenMessage
from app.core.database import session_factory
from app.core.deps import get_current_user
from app.modules.usuarios.models import Usuario

router = APIRouter()

def get_auth_service(session: Session = Depends(session_factory)) -> AuthService:
    return AuthService(session)

@router.post("/register", response_model=UserPublic, status_code=201)
def register(
    data: UserRegister,
    service: AuthService = Depends(get_auth_service)
):
    return service.register(data)

@router.post("/token", response_model=TokenMessage)
def login(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    service: AuthService = Depends(get_auth_service)
):
    token = service.login(form_data.username, form_data.password)
    
    response.set_cookie(
        key="access_token",
        value=f"Bearer {token}",
        httponly=True,
        samesite="lax",
        secure=False,  # True in production
        max_age=1800  # 30 minutes
    )
    
    return {"message": "Login successful"}

@router.post("/logout", response_model=TokenMessage)
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Logout successful"}

@router.get("/me", response_model=UserPublic)
def me(current_user: Usuario = Depends(get_current_user)):
    return current_user
```

## Execution Steps

1. Create `core/security.py` with password hashing and JWT functions
2. Create `core/deps.py` with authentication dependencies
3. Create `modules/auth/schemas.py` with register/login schemas
4. Create `modules/auth/service.py` with register/login logic
5. Create `modules/auth/router.py` with endpoints
6. Set cookie with httponly=True in login endpoint
7. Delete cookie in logout endpoint

## Output Contract

Return:
- Password hashing with bcrypt
- JWT token creation and validation
- HttpOnly cookie management
- Authentication dependencies
- Register endpoint (409 on duplicate)
- Login endpoint (401 on invalid credentials, 400 on disabled)
- Logout endpoint
- /me endpoint

## References

- Security project from course (base implementation)
- Backend specification (auth flow, error codes)
- RN-04 (role permissions)
