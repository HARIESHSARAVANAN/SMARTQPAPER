from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from auth.dependencies import require_role
from models.exam import Exam
from models.subject import Subject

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
# GET ALL EXAMS CREATED BY TEACHER
# ============================================================

@router.get("/teacher/exams")
def get_teacher_exams(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    exams = db.query(Exam).filter(
        Exam.created_by == current_user.id,
        Exam.deleted_at.is_(None)
    ).all()

    result = []

    for exam in exams:
        subject = db.query(Subject).filter(
            Subject.id == exam.subject_id
        ).first()

        result.append({
            "exam_id": exam.id,
            "exam_name": exam.exam_name,
            "template_type": exam.template_type,
            "subject_name": subject.name if subject else "Unknown",
            "duration": exam.duration,
            "start_time": exam.start_time,
            "end_time": exam.end_time,
            "created_at": exam.created_at
        })

    return result


# ============================================================
# GET SINGLE EXAM SUMMARY
# ============================================================

@router.get("/teacher/exam/{exam_id}")
def get_exam_summary(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    exam = db.query(Exam).filter(
        Exam.id == exam_id,
        Exam.deleted_at.is_(None)
    ).first()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    subject = db.query(Subject).filter(
        Subject.id == exam.subject_id
    ).first()

    return {
        "exam_id": exam.id,
        "exam_name": exam.exam_name,
        "template_type": exam.template_type,
        "subject_name": subject.name if subject else "Unknown",
        "duration": exam.duration,
        "start_time": exam.start_time,
        "end_time": exam.end_time,
        "created_at": exam.created_at
    }