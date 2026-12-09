from typing import Optional

from pydantic import BaseModel, Field


class TextGenerateRequest(BaseModel):
    text: str = Field(..., min_length=1)
    title: Optional[str] = None
    numQuestions: int = Field(10, ge=1, le=30)
