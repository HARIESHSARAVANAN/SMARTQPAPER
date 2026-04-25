from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from auth.dependencies import require_role
from models.question_bank import QuestionBank
from schemas.paper_schema import PaperGenerateRequest
from typing import List
import random

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/generate-paper")
def generate_structured_paper(
    data: PaperGenerateRequest,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):

    final_output = []
    grand_total_marks = 0
    grand_total_questions = 0

    for part in data.parts:

        required_marks = part.marks_per_question
        required_count = part.number_of_questions

        # Fetch eligible questions
        questions = db.query(QuestionBank).filter(
            QuestionBank.subject_id == data.subject_id,
            QuestionBank.unit_id.in_(data.unit_ids),
            QuestionBank.topic_id.in_(data.topic_ids),
            QuestionBank.marks == required_marks
        ).all()

        if len(questions) < required_count:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough questions for {part.part_name}"
            )

        selected = random.sample(questions, required_count)

        part_total = required_marks * required_count
        grand_total_marks += part_total
        grand_total_questions += required_count

        final_output.append({
            "part_name": part.part_name,
            "marks_per_question": required_marks,
            "number_of_questions": required_count,
            "part_total_marks": part_total,
            "questions": [
                {
                    "question_id": q.id,
                    "question_text": q.question_text,
                    "marks": q.marks
                }
                for q in selected
            ]
        })

    return {
        "total_questions": grand_total_questions,
        "total_marks": grand_total_marks,
        "paper_structure": final_output
    }
