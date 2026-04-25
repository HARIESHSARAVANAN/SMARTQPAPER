from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import SessionLocal
from models.subject import Subject
from models.exam import Exam
from models.student_exam_attempt import StudentExamAttempt

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/dashboard/overview")
def dashboard_overview(db: Session = Depends(get_db)):

    recent_subjects = (
        db.query(Subject)
        .order_by(Subject.created_at.desc())
        .limit(5)
        .all()
    )

    recent_exams = (
        db.query(Exam)
        .order_by(Exam.created_at.desc())
        .limit(5)
        .all()
    )

    pending = (
        db.query(StudentExamAttempt)
        .filter(StudentExamAttempt.status == "submitted")
        .limit(5)
        .all()
    )

    return {
        "recent_subjects": [
            {"id": s.id, "name": s.name} for s in recent_subjects
        ],

        "recent_exams": [
            {"id": e.id, "name": e.exam_name} for e in recent_exams
        ],

        "pending_evaluations": [
            {"exam_id": p.exam_id} for p in pending
        ]
    }