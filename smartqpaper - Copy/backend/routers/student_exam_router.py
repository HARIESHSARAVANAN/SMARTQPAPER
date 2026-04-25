from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from database import SessionLocal
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from auth.dependencies import require_role
from models.exam import Exam

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =====================================================
# START EXAM
# =====================================================

@router.post("/student/exams/{exam_id}/start")
def start_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("student"))
):

    existing = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.exam_id == exam_id,
        StudentExamAttempt.student_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="You have already attempted this exam"
        )

    attempt = StudentExamAttempt(
        student_id=current_user.id,
        exam_id=exam_id,
        status="started"
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return {
        "message": "Exam started",
        "attempt_id": attempt.id
    }


# =====================================================
# SUBMIT EXAM
# =====================================================

@router.post("/student/exams/{exam_id}/submit")
def submit_exam(
    exam_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("student"))
):

    attempt = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.exam_id == exam_id,
        StudentExamAttempt.student_id == current_user.id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Exam attempt not found"
        )

    answers = payload.get("answers")

    if not answers:
        raise HTTPException(status_code=400, detail="Answers not provided")

    # store question order preserving array format
    if isinstance(answers, list):
        for order, item in enumerate(answers, start=1):
            ans = StudentExamAnswer(
                attempt_id=attempt.id,
                question_id=int(item["question_id"]),
                question_order=order,
                answer_text=item["answer_text"]
            )
            db.add(ans)
    elif isinstance(answers, dict):
        # fallback for old dict format just in case
        for order, (question_id, answer_text) in enumerate(answers.items(), start=1):
            ans = StudentExamAnswer(
                attempt_id=attempt.id,
                question_id=int(question_id),
                question_order=order,
                answer_text=answer_text
            )
            db.add(ans)

    attempt.status = "submitted"
    attempt.submitted_at = datetime.utcnow()

    db.commit()

    return {"message": "Exam submitted successfully"}