from pydantic import BaseModel, Field


class AISummaryResponse(BaseModel):
    summary: str = Field(
        ...,
        min_length=1,
        max_length=1000,
    )