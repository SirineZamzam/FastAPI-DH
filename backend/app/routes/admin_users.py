from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.core.security import hash_password
from app.database.database import get_db
from app.models.user import User
from app.schemas.admin_user import (
    AdminUserCreate,
    AdminUserUpdate,
    UserListResponse,
)
from app.schemas.user import UserResponse


router = APIRouter(
    prefix="/users",
    tags=["Admin - Users"]
)


# ============================================================
# CREATE USER
# ============================================================

@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_user(
    data: AdminUserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    existing_user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists"
        )

    new_user = User(
        first_name=data.first_name,
        last_name=data.last_name,
        email=data.email,
        phone=data.phone,
        city=data.city,
        age=data.age,
        type=data.type,
        password_hash=hash_password(data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# ============================================================
# GET ALL ACTIVE USERS
# ============================================================

@router.get(
    "",
    response_model=UserListResponse
)
def get_users(
    page: int = Query(
        default=1,
        ge=1
    ),
    limit: int = Query(
        default=10,
        ge=1,
        le=100
    ),
    age: int | None = Query(
        default=None,
        ge=13,
        le=120
    ),
    city: str | None = None,
    type: str | None = None,
    first_name: str | None = None,
    last_name: str | None = None,
    email: str | None = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    query = (
        db.query(User)
        .filter(User.is_deleted == False)
    )

    # -------------------------
    # FILTERING
    # -------------------------

    if age is not None:
        query = query.filter(
            User.age == age
        )

    if city:
        query = query.filter(
            User.city.ilike(f"%{city.strip()}%")
        )

    if type:
        if type not in ["admin", "client"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Type must be admin or client"
            )

        query = query.filter(
            User.type == type
        )

    if first_name:
        query = query.filter(
            User.first_name.ilike(
                f"%{first_name.strip()}%"
            )
        )

    if last_name:
        query = query.filter(
            User.last_name.ilike(
                f"%{last_name.strip()}%"
            )
        )

    if email:
        query = query.filter(
            User.email.ilike(
                f"%{email.strip()}%"
            )
        )

    # -------------------------
    # TOTAL BEFORE PAGINATION
    # -------------------------

    total = query.count()

    # -------------------------
    # PAGINATION
    # -------------------------

    total_pages = ceil(total / limit) if total else 0

    offset = (page - 1) * limit

    users = (
        query
        .order_by(User.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "users": users
    }


# ============================================================
# UPDATE USER
# ============================================================

@router.put(
    "/{user_id}",
    response_model=UserResponse
)
def update_user(
    user_id: int,
    data: AdminUserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check email belongs to another user
    existing_user = (
        db.query(User)
        .filter(
            User.email == data.email,
            User.id != user_id
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists"
        )

    user.first_name = data.first_name
    user.last_name = data.last_name
    user.email = data.email
    user.phone = data.phone
    user.city = data.city
    user.age = data.age
    user.type = data.type

    if data.password is not None:
        user.password_hash = hash_password(
            data.password
        )

    db.commit()
    db.refresh(user)

    return user


# ============================================================
# SOFT DELETE USER
# ============================================================

@router.delete(
    "/{user_id}",
    status_code=status.HTTP_200_OK
)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.is_deleted:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already deleted"
        )

    user.is_deleted = True
    user.deleted_at = func.now()

    db.commit()

    return {
        "message": "User deleted successfully"
    }