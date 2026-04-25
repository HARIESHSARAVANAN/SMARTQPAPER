from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal, List


# ================================
# CREATE SCHEMA
# ================================

class ExamCreate(BaseModel):
    exam_name: str = Field(..., min_length=1)
    template_type: Literal["CAT1", "CAT2", "SEM"]
    subject_id: int
    duration: int
    start_time: datetime
    end_time: datetime


# ================================
# BASE RESPONSE
# ================================

class ExamResponse(BaseModel):
    id: int
    exam_name: str
    template_type: str
    subject_id: int
    duration: int
    start_time: datetime
    end_time: datetime
    created_at: datetime

    status: str
    total_marks: int

    class Config:
        from_attributes = True


# ================================
# OVERVIEW RESPONSE
# ================================

class ExamOverviewResponse(BaseModel):
    upcoming: List[ExamResponse]
    live: List[ExamResponse]
    completed: List[ExamResponse]


# ================================
# DETAIL RESPONSE
# ================================

class ExamDetailResponse(ExamResponse):
    pass


# ================================
# PREVIEW RESPONSE
# ================================

class QuestionPreview(BaseModel):
    id: int
    question_text: str
    marks: int
    unit_number: int

    class Config:
        from_attributes = True


class SectionPreview(BaseModel):
    section_name: str
    questions: List[QuestionPreview]


class ExamPreviewResponse(BaseModel):
    exam_id: int
    exam_name: str
    template_type: str
    total_marks: int
    duration: int   # ⭐ IMPORTANT FIX
    sections: List[SectionPreview]