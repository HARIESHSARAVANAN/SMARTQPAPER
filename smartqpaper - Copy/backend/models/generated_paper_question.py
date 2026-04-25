from sqlalchemy import Column, Integer, ForeignKey, String
from sqlalchemy.orm import relationship
from database import Base


class GeneratedPaperQuestion(Base):
    __tablename__ = "generated_paper_questions"

    id = Column(Integer, primary_key=True, index=True)

    paper_id = Column(Integer, ForeignKey("generated_papers.id"))
    question_id = Column(Integer, ForeignKey("question_bank.id"))

    section_name = Column(String, nullable=False)
    marks = Column(Integer, nullable=False)

    # Relationships
    paper = relationship("GeneratedPaper", back_populates="questions")
