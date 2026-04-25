from pydantic import BaseModel, field_validator
from typing import Optional


class QuestionBankCreate(BaseModel):
    question_text: str
    marks: int
    difficulty: str

    @field_validator("question_text")
    @classmethod
    def validate_question_text(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Question text cannot be empty")
        return value

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, value: str):
        value = value.lower().strip()
        if value not in ["easy", "medium", "hard"]:
            raise ValueError("Difficulty must be easy, medium, or hard")
        return value


class QuestionBankResponse(BaseModel):
    id: int
    question_text: str
    marks: int
    difficulty: str
    subject_id: int
    unit_id: int
    topic_id: int
    created_by: int

    class Config:
        from_attributes = True