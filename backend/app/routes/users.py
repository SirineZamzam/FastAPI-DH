from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.security import hash_password

from app.database.database import get_db

from app.models.user import User

from app.schemas.user import UserMeUpdate, UserResponse


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_information(
    current_user: User = Depends(get_current_user)
):
    return current_user


@router.put(
    "/me",
    response_model=UserResponse
)
def update_my_information(
    data: UserMeUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check whether the email is being changed
    if data.email is not None and data.email != current_user.email:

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

    # Update only the fields that were actually provided
    update_data = data.model_dump(
        exclude_unset=True
    )

    # Never allow role or soft-delete fields to be changed
    update_data.pop("type", None)
    update_data.pop("is_deleted", None)
    update_data.pop("deleted_at", None)

    # Hash password before storing it
    if "password" in update_data:
        password = update_data.pop("password")

        if password is not None:
            current_user.password_hash = hash_password(password)

    # Update the remaining fields
    for field, value in update_data.items():
        setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)

    return current_user