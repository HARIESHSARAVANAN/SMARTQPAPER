from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from database import SessionLocal
from auth.dependencies import require_role

from models.user import User
from models.subject import Subject
from models.unit import Unit
from models.topic import Topic
from models.question_bank import QuestionBank

from schemas.subject_schema import (
    SubjectCreate,
    SubjectUpdate,
    SubjectResponse,
    SubjectHierarchyResponse,
    SubjectOverviewResponse,
    UnitSummary,
    TopicSummary
)

router = APIRouter()


# ============================================================
# DB Dependency
# ============================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ============================================================
# CREATE SUBJECT (Teacher Only)
# ============================================================

@router.post("/subjects/", response_model=SubjectResponse)
def create_subject(
    subject: SubjectCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    existing = db.query(Subject).filter(
        func.lower(Subject.name) == subject.name.lower()
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Subject already exists")

    new_subject = Subject(
        name=subject.name.strip(),
        created_by=current_user.id
    )

    db.add(new_subject)
    db.commit()
    db.refresh(new_subject)

    return new_subject


# ============================================================
# GET ALL SUBJECTS (Teacher + Student)
# ============================================================

@router.get("/subjects", response_model=List[SubjectOverviewResponse])
def get_subjects(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student", "admin"))
):

    subjects = db.query(Subject).all()
    result = []

    for subject in subjects:

        total_units = db.query(func.count(Unit.id)).filter(
            Unit.subject_id == subject.id
        ).scalar()

        total_topics = db.query(func.count(Topic.id))\
            .join(Unit, Topic.unit_id == Unit.id)\
            .filter(Unit.subject_id == subject.id)\
            .scalar()

        total_questions = db.query(func.count(QuestionBank.id))\
            .join(Topic, QuestionBank.topic_id == Topic.id)\
            .join(Unit, Topic.unit_id == Unit.id)\
            .filter(Unit.subject_id == subject.id)\
            .scalar()

        user = db.query(User).filter(User.id == subject.created_by).first()
        created_by_name = user.name if user else "Unknown"

        result.append({
            "id": subject.id,
            "name": subject.name,
            "created_by": subject.created_by,
            "created_by_name": created_by_name,
            "created_at": subject.created_at,
            "total_units": total_units,
            "total_topics": total_topics,
            "total_questions": total_questions
        })

    return result


# ============================================================
# GET SINGLE SUBJECT (Teacher + Student)
# ============================================================

@router.get("/subjects/{subject_id}", response_model=SubjectResponse)
def get_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student"))
):

    subject = db.query(Subject).filter(
        Subject.id == subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    return subject


# ============================================================
# UPDATE SUBJECT (Teacher Only)
# ============================================================

@router.put("/subjects/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: int,
    updated_data: SubjectUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    subject = db.query(Subject).filter(
        Subject.id == subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    existing = db.query(Subject).filter(
        func.lower(Subject.name) == updated_data.name.lower(),
        Subject.id != subject_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Subject name already exists")

    subject.name = updated_data.name.strip()

    db.commit()
    db.refresh(subject)

    return subject


# ============================================================
# DELETE SUBJECT (Teacher Only)
# ============================================================

@router.delete("/subjects/{subject_id}")
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    subject = db.query(Subject).filter(
        Subject.id == subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    db.delete(subject)
    db.commit()

    return {"message": "Subject deleted successfully"}


# ============================================================
# SUBJECT HIERARCHY (Teacher + Student)
# ============================================================

@router.get("/subjects/{subject_id}/hierarchy", response_model=SubjectHierarchyResponse)
def get_subject_hierarchy(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student"))
):

    subject = db.query(Subject).filter(
        Subject.id == subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    units = db.query(Unit).filter(
        Unit.subject_id == subject_id
    ).all()

    unit_list = []
    total_topics = 0
    total_questions = 0

    for unit in units:

        topics = db.query(Topic).filter(
            Topic.unit_id == unit.id
        ).all()

        topic_list = []
        unit_question_count = 0

        for topic in topics:

            question_count = db.query(func.count(QuestionBank.id)).filter(
                QuestionBank.topic_id == topic.id
            ).scalar()

            topic_list.append(
                TopicSummary(
                    id=topic.id,
                    name=topic.name,
                    question_count=question_count
                )
            )

            unit_question_count += question_count

        unit_summary = UnitSummary(
            id=unit.id,
            name=unit.name,
            topic_count=len(topics),
            question_count=unit_question_count,
            topics=topic_list
        )

        unit_list.append(unit_summary)

        total_topics += len(topics)
        total_questions += unit_question_count

    return SubjectHierarchyResponse(
        id=subject.id,
        name=subject.name,
        created_by=subject.created_by,
        created_at=subject.created_at,
        total_units=len(units),
        total_topics=total_topics,
        total_questions=total_questions,
        units=unit_list
    )