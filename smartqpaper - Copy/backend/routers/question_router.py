from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from models.question import Question
from models.exam import Exam
from schemas.question_schema import QuestionCreate, QuestionResponse
from auth.dependencies import require_role

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/exams/{exam_id}/add-question", response_model=QuestionResponse)
def add_question(
    exam_id: int,
    question: QuestionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):

    exam = db.query(Exam).filter(Exam.id == exam_id).first()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    new_question = Question(
        question_text=question.question_text,
        option_a=question.option_a,
        option_b=question.option_b,
        option_c=question.option_c,
        option_d=question.option_d,
        correct_answer=question.correct_answer,
        marks=question.marks,  # ✅ NEW
        exam_id=exam_id
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question
