from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from auth.dependencies import require_role

from models.subject import Subject
from models.unit import Unit
from models.topic import Topic
from models.question_bank import QuestionBank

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
# GET ALL SUBJECTS (Teacher View)
# ============================================================

@router.get("/subjects")
def get_subjects(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    subjects = db.query(Subject).all()

    result = []

    for subject in subjects:
        unit_count = db.query(Unit).filter(
            Unit.subject_id == subject.id
        ).count()

        topic_count = db.query(Topic).join(Unit).filter(
            Unit.subject_id == subject.id
        ).count()

        question_count = db.query(QuestionBank).filter(
            QuestionBank.subject_id == subject.id
        ).count()

        result.append({
            "id": subject.id,
            "name": subject.name,
            "created_at": subject.created_at,
            "units": unit_count,
            "topics": topic_count,
            "questions": question_count
        })

    return result


# ============================================================
# GET FULL SUBJECT STRUCTURE
# ============================================================

@router.get("/subjects/{subject_id}/full")
def get_full_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    subject = db.query(Subject).filter(
        Subject.id == subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    result = {
        "id": subject.id,
        "name": subject.name,
        "created_at": subject.created_at,
        "units": []
    }

    for unit in subject.units:
        unit_data = {
            "id": unit.id,
            "name": unit.name,
            "topics": []
        }

        for topic in unit.topics:
            question_count = db.query(QuestionBank).filter(
                QuestionBank.topic_id == topic.id
            ).count()

            unit_data["topics"].append({
                "id": topic.id,
                "name": topic.name,
                "question_count": question_count
            })

        result["units"].append(unit_data)

    return result