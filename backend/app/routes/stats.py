from fastapi import APIRouter, Depends

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User


router = APIRouter(
    prefix="/stats",
    tags=["Statistics"]
)


@router.get("/count")
def get_user_count(
    db: Session = Depends(get_db)
):
    total_users = (
        db.query(User)
        .filter(User.is_deleted == False)
        .count()
    )

    return {
        "total_users": total_users
    }


@router.get("/average-age")
def get_average_age(
    db: Session = Depends(get_db)
):
    average_age = (
        db.query(func.avg(User.age))
        .filter(User.is_deleted == False)
        .scalar()
    )

    if average_age is None:
        average_age = 0

    return {
        "average_age": round(float(average_age), 2)
    }


@router.get("/top-cities")
def get_top_cities(
    db: Session = Depends(get_db)
):
    normalized_city = func.lower(
        func.trim(User.city)
    )

    display_city = func.initcap(
        func.trim(User.city)
    )

    cities = (
        db.query(
            display_city.label("city"),
            func.count(User.id).label("count")
        )
        .filter(User.is_deleted == False)
        .group_by(normalized_city, display_city)
        .order_by(func.count(User.id).desc())
        .limit(3)
        .all()
    )

    return {
        "cities": [
            {
                "city": city,
                "count": count
            }
            for city, count in cities
        ]
    }