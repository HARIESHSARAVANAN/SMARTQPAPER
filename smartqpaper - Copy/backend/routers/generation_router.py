from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from database import SessionLocal
from auth.dependencies import require_role
from models.exam import Exam
from models.subject import Subject
from models.unit import Unit
from schemas.generation_schema import GeneratePaperRequest

router = APIRouter()


# =====================================================
# DB
# =====================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =====================================================
# GENERATE EXAM (NEW ARCHITECTURE)
# =====================================================

@router.post("/generate-paper")
def generate_exam(
    data: GeneratePaperRequest,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    subject = db.query(Subject).filter(
        Subject.id == data.subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    exam_type = data.exam_type.upper()

    if exam_type not in ["CAT1", "CAT2", "SEM"]:
        raise HTTPException(status_code=400, detail="Invalid exam type")

    # ---------------- UNIT VALIDATION ----------------
    if exam_type == "CAT1":
        required_units = [1, 2]
    elif exam_type == "CAT2":
        required_units = [3, 4]
    else:
        required_units = [1, 2, 3, 4, 5]

    subject_units = db.query(Unit).filter(
        Unit.subject_id == data.subject_id
    ).all()

    subject_unit_numbers = {u.unit_number for u in subject_units}

    for unit in required_units:
        if unit not in subject_unit_numbers:
            raise HTTPException(
                status_code=400,
                detail=f"Subject missing Unit {unit} for {exam_type}"
            )

    # ---------------- CREATE EXAM ----------------
    now = datetime.utcnow()

    exam = Exam(
        exam_name=f"{exam_type} - {subject.name}",
        template_type=exam_type,
        subject_id=data.subject_id,
        duration=data.duration,
        start_time=data.start_time,
        end_time=data.end_time,
        created_by=current_user.id
    )

    db.add(exam)
    db.commit()
    db.refresh(exam)

    return {
        "message": "Exam created successfully",
        "exam_id": exam.id,
        "exam_name": exam.exam_name,
        "template_type": exam.template_type
    }