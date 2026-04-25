from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database import SessionLocal
from auth.dependencies import require_role
from models.exam import Exam
from models.subject import Subject

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/student/dashboard")
def student_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("student"))
):

    now = datetime.utcnow()

    exams = db.query(Exam).all()

    live = 0
    upcoming = 0
    completed = 0

    for exam in exams:

        if exam.start_time <= now <= exam.end_time:
            live += 1
        elif now < exam.start_time:
            upcoming += 1
        else:
            completed += 1

    subject_count = db.query(Subject).count()

    return {
        "live_exams": live,
        "upcoming_exams": upcoming,
        "completed_exams": completed,
        "subjects": subject_count
    }