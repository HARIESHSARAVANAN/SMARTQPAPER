from pydantic import BaseModel, field_validator
from typing import List
from datetime import datetime


# ===============================
# CREATE SUBJECT
# ===============================
class SubjectCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Subject name cannot be empty")
        return value


# ===============================
# UPDATE SUBJECT
# ===============================
class SubjectUpdate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Subject name cannot be empty")
        return value


# ===============================
# BASIC RESPONSE
# ===============================
class SubjectResponse(BaseModel):
    id: int
    name: str
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True


# ===============================
# SUBJECT OVERVIEW (WITH COUNTS)
# ===============================
class SubjectOverviewResponse(BaseModel):
    id: int
    name: str
    created_by: int
    created_by_name: str | None = None
    created_at: datetime
    total_units: int
    total_topics: int
    total_questions: int

    class Config:
        from_attributes = True


# ===============================
# HIERARCHY RESPONSE MODELS
# ===============================

class TopicSummary(BaseModel):
    id: int
    name: str
    question_count: int


class UnitSummary(BaseModel):
    id: int
    name: str
    topic_count: int
    question_count: int
    topics: List[TopicSummary]


class SubjectHierarchyResponse(BaseModel):
    id: int
    name: str
    created_by: int
    created_at: datetime
    total_units: int
    total_topics: int
    total_questions: int
    units: List[UnitSummary]