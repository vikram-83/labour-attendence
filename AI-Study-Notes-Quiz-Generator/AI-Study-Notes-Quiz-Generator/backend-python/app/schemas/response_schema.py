from typing import List, Optional

from pydantic import BaseModel, Field, field_validator, model_validator


class KeyConcept(BaseModel):
    title: str
    description: str


class Question(BaseModel):
    question: str
    options: List[str] = Field(..., min_length=4, max_length=4)
    correctAnswer: int = Field(..., ge=0, le=3)
    explanation: str = ""

    @field_validator("options")
    @classmethod
    def options_not_blank(cls, v):
        if any(not str(o).strip() for o in v):
            raise ValueError("options must be non-empty")
        return [str(o).strip() for o in v]


class StudyContent(BaseModel):
    """Mirrors the StudySession document. `userId` is attached by the Node gateway."""

    userId: Optional[str] = None
    title: str
    sourceType: str = "text"  # "pdf" | "text"
    originalFileName: str = ""
    summary: str
    keyConcepts: List[KeyConcept]
    questions: List[Question]

    @model_validator(mode="after")
    def non_empty(self):
        if not self.keyConcepts:
            raise ValueError("keyConcepts must not be empty")
        if not self.questions:
            raise ValueError("questions must not be empty")
        return self
