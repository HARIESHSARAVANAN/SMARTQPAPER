from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)
    unit_id = Column(Integer, ForeignKey("units.id"), nullable=False)

    __table_args__ = (
        UniqueConstraint("unit_id", "name", name="unique_topic_per_unit"),
    )

    # Relationships
    unit = relationship("Unit", back_populates="topics")

    questions = relationship(
        "QuestionBank",
        back_populates="topic",
        cascade="all, delete"
    )