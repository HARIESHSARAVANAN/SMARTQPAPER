from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional


# ---------------- STUDENT RESULT (Analytics) ----------------

class StudentResult(BaseModel):
    student_id: int
    student_name: str
    score: int
    submitted_at: Optional[datetime]


# ---------------- EXAM ANALYTICS RESPONSE ----------------

class ExamResultsResponse(BaseModel):
    exam_id: int
    exam_title: str
    total_students: int
    average_score: float
    highest_score: int
    lowest_score: int
    pass_percentage: float
    top_performer: dict


# ---------------- LEADERBOARD RESPONSE ----------------

class LeaderboardResponse(BaseModel):
    rank: int
    student_id: int
    student_name: str
    score: int
    percentile: float
