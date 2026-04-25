from pydantic import BaseModel
from typing import List
from datetime import datetime


# ---------------- ANSWER SUBMIT ----------------

class AnswerSubmit(BaseModel):
    question_id: int
    selected_option: str


class ExamSubmit(BaseModel):
    exam_id: int
    answers: List[AnswerSubmit]


# ---------------- ATTEMPT HISTORY ----------------

class AttemptHistoryResponse(BaseModel):
    attempt_id: int
    exam_id: int
    exam_title: str
    score: int
    submitted_at: datetime

    class Config:
        from_attributes = True
