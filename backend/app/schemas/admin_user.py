import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.schemas.user import UserResponse


class AdminUserCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    first_name: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    last_name: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    email: EmailStr

    phone: str = Field(
        ...,
        min_length=8,
        max_length=20
    )

    city: str = Field(
        ...,
        min_length=1,
        max_length=100
    )

    age: int = Field(
        ...,
        ge=13,
        le=120
    )

    type: Literal["admin", "client"]

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )

    @field_validator("first_name", "last_name", "city")
    @classmethod
    def validate_not_empty(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        value = value.strip()

        pattern = r"^\+?[0-9]{8,15}$"

        if not re.fullmatch(pattern, value):
            raise ValueError(
                "Phone number must contain 8-15 digits and may start with +"
            )

        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if not any(char.isupper() for char in value):
            raise ValueError(
                "Password must contain at least one uppercase letter"
            )

        if not any(char.isdigit() for char in value):
            raise ValueError(
                "Password must contain at least one number"
            )

        return value


class AdminUserUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    first_name: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    last_name: str = Field(
        ...,
        min_length=1,
        max_length=50
    )

    email: EmailStr

    phone: str = Field(
        ...,
        min_length=8,
        max_length=20
    )

    city: str = Field(
        ...,
        min_length=1,
        max_length=100
    )

    age: int = Field(
        ...,
        ge=13,
        le=120
    )

    type: Literal["admin", "client"]

    password: str | None = Field(
        default=None,
        min_length=8,
        max_length=128
    )

    @field_validator("first_name", "last_name", "city")
    @classmethod
    def validate_not_empty(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(
            r"^\+?[0-9]{8,15}$",
            value
        ):
            raise ValueError(
                "Phone number must contain 8-15 digits and may start with +"
            )

        return value

    @field_validator("password")
    @classmethod
    def validate_password(
        cls,
        value: str | None
    ) -> str | None:

        if value is None:
            return value

        if not any(char.isupper() for char in value):
            raise ValueError(
                "Password must contain at least one uppercase letter"
            )

        if not any(char.isdigit() for char in value):
            raise ValueError(
                "Password must contain at least one number"
            )

        return value


class UserListResponse(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int
    users: list[UserResponse]