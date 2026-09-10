from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.core.dependencies import require_admin
from app.schemas.ai import AISummaryResponse
from app.services.ai_service import generate_user_summary
from app.services.rate_limit_service import check_rate_limit


router = APIRouter(
    prefix="/users",
    tags=["AI"],
)


@router.post(
    "/{user_id}/ai-summary",
    response_model=AISummaryResponse,
)
def create_ai_summary(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if not check_rate_limit(current_user.id):
        raise HTTPException(
            status_code=429,
            detail="Too many AI requests. Please wait a minute and try again.",
        )

    user = (
        db.query(User)
        .filter(
            User.id == user_id,
            User.is_deleted == False,
        )
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Active user not found.",
        )

    try:
        summary = generate_user_summary(
            first_name=user.first_name,
            last_name=user.last_name,
            age=user.age,
            city=user.city,
            user_type=user.type,
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="AI service is currently unavailable. Please try again later.",
        )

    return {
        "summary": summary,
    }