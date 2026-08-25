from datetime import datetime
import re

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserBase(BaseModel):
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


class UserResponse(UserBase):
    id: int
    type: str
    is_deleted: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserMeUpdate(BaseModel):
    first_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    last_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        min_length=8,
        max_length=20
    )

    city: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    age: int | None = Field(
        default=None,
        ge=13,
        le=120
    )

    password: str | None = Field(
        default=None,
        min_length=8,
        max_length=128
    )

    @field_validator("first_name", "last_name")
    @classmethod
    def validate_not_empty(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("city")
    @classmethod
    def validate_city(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value.title()

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        pattern = r"^\+?[0-9]{8,15}$"

        if not re.fullmatch(pattern, value):
            raise ValueError(
                "Phone number must contain 8-15 digits and may start with +"
            )

        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str | None) -> str | None:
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