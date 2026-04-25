from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime
from datetime import datetime
from database import Base

class StudentAnswer(Base):
    __tablename__ = "student_answers"

    id = Column(Integer, primary_key=True, index=True)

    submission_id = Column(Integer, ForeignKey("exam_submissions.id"))
    question_id = Column(Integer)

    answer_text = Column(Text)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)