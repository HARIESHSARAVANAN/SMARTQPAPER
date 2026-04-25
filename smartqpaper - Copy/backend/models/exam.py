from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base


class Exam(Base):
    __tablename__ = "exams"

    id = Column(Integer, primary_key=True, index=True)

    exam_name = Column(String, nullable=False)
    template_type = Column(String, nullable=False)

    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)

    duration = Column(Integer, nullable=False)

    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    subject = relationship("Subject")
    creator = relationship("User")