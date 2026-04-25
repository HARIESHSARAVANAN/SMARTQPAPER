from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey
from datetime import datetime
from database import Base

class ExamSubmission(Base):
    __tablename__ = "exam_submissions"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id"))
    student_id = Column(Integer, ForeignKey("users.id"))

    violation_count = Column(Integer, default=0)

    status = Column(Text, default="submitted")

    submitted_at = Column(DateTime, default=datetime.utcnow)