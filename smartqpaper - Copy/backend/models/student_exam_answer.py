from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime
from datetime import datetime
from database import Base

class StudentExamAnswer(Base):
    __tablename__ = "student_exam_answers"

    id = Column(Integer, primary_key=True, index=True)

    attempt_id = Column(Integer, ForeignKey("student_exam_attempts.id"))

    question_id = Column(Integer)

    question_order = Column(Integer)   # ⭐ VERY IMPORTANT

    answer_text = Column(Text)

    marks_awarded = Column(Integer, default=0)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)