from sqlalchemy import Column, Integer, DateTime, ForeignKey, String
from sqlalchemy.sql import func
from database import Base


class StudentExamAttempt(Base):

    __tablename__ = "student_exam_attempts"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(Integer, ForeignKey("users.id"))
    exam_id = Column(Integer, ForeignKey("exams.id"))

    status = Column(String, default="started")

    started_at = Column(DateTime, server_default=func.now())
    submitted_at = Column(DateTime, nullable=True)