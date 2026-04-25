from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


# -----------------------------
# Question Response
# -----------------------------
class QuestionResponse(BaseModel):
    id: int
    question_text: str
    marks: int

    class Config:
        from_attributes = True


# -----------------------------
# Start Exam Response
# -----------------------------
class StartExamResponse(BaseModel):
    message: str
    student_exam_id: int
    expires_at: datetime


# -----------------------------
# Submit Answer Request
# -----------------------------
class AnswerSubmission(BaseModel):
    question_id: int
    answer_text: str


class SubmitExamRequest(BaseModel):
    answers: List[AnswerSubmission]


# -----------------------------
# Attempt History Response
# -----------------------------
class AttemptHistoryResponse(BaseModel):
    id: int
    exam_id: int
    submitted: bool
    total_score: int
    submitted_at: Optional[datetime]

    class Config:
        from_attributes = True


# -----------------------------
# Result Response
# -----------------------------
class EvaluatedAnswer(BaseModel):
    question: str
    max_marks: int
    marks_awarded: int


class ResultResponse(BaseModel):
    status: str
    exam_title: Optional[str] = None
    submitted_at: Optional[datetime] = None
    total_score: Optional[int] = None
    answers: Optional[List[EvaluatedAnswer]] = None