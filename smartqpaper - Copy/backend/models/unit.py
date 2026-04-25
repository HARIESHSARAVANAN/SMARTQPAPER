from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base


class Unit(Base):
    __tablename__ = "units"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    # IMPORTANT: Required for template validation
    unit_number = Column(Integer, nullable=False)

    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)

    __table_args__ = (
        UniqueConstraint("subject_id", "unit_number", name="unique_unit_number_per_subject"),
        UniqueConstraint("subject_id", "name", name="unique_unit_name_per_subject"),
    )

    # Relationships
    subject = relationship("Subject", back_populates="units")

    topics = relationship(
        "Topic",
        back_populates="unit",
        cascade="all, delete"
    )