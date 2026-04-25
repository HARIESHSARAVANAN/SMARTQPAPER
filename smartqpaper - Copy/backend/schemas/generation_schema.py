from pydantic import BaseModel
from typing import List, Optional


class GeneratePaperRequest(BaseModel):
    subject_id: int
    exam_type: str  # CAT1 | CAT2 | SEM


class ChoiceQuestion(BaseModel):
    question_id: int
    question_text: str
    marks: int
    unit_id: int


class QuestionPair(BaseModel):
    question_number: int
    option_a: ChoiceQuestion
    option_b: ChoiceQuestion


class GeneratePaperResponse(BaseModel):
    exam_type: str
    total_marks: int
    part_a: List[ChoiceQuestion]
    part_b: List[QuestionPair]
    part_c: List[QuestionPair]
