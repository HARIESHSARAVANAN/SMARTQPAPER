from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from io import StringIO
import csv

from database import SessionLocal
from auth.dependencies import require_role
from models.question_bank import QuestionBank
from models.topic import Topic
from models.unit import Unit

from schemas.question_bank_schema import (
    QuestionBankCreate,
    QuestionBankResponse
)

router = APIRouter()


# =========================================================
# DB Dependency
# =========================================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================================================
# 1️⃣ CREATE QUESTION UNDER TOPIC (Teacher Only)
# =========================================================
@router.post("/topics/{topic_id}/questions", response_model=QuestionBankResponse)
def create_question(
    topic_id: int,
    question: QuestionBankCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):

    topic = db.query(Topic).filter(Topic.id == topic_id).first()

    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    unit = db.query(Unit).filter(Unit.id == topic.unit_id).first()

    question_text = question.question_text.strip()

    if not question_text:
        raise HTTPException(status_code=400, detail="Question text cannot be empty")

    new_question = QuestionBank(
        question_text=question_text,
        marks=question.marks,
        difficulty=question.difficulty.strip(),
        subject_id=unit.subject_id,
        unit_id=unit.id,
        topic_id=topic.id,
        created_by=current_user.id
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question


# =========================================================
# 2️⃣ GET QUESTIONS BY TOPIC (Teacher + Student)
# =========================================================
@router.get("/topics/{topic_id}/questions", response_model=List[QuestionBankResponse])
def get_questions_by_topic(
    topic_id: int,
    difficulty: Optional[str] = Query(None),
    marks: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher", "student"))
):

    topic = db.query(Topic).filter(Topic.id == topic_id).first()

    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    query = db.query(QuestionBank).filter(
        QuestionBank.topic_id == topic_id
    )

    if difficulty:
        query = query.filter(QuestionBank.difficulty == difficulty)

    if marks:
        query = query.filter(QuestionBank.marks == marks)

    if search:
        query = query.filter(
            QuestionBank.question_text.ilike(f"%{search}%")
        )

    return query.order_by(QuestionBank.created_at.desc()).all()


# =========================================================
# 3️⃣ GET QUESTIONS BY UNIT (Teacher + Student)
# =========================================================
@router.get("/units/{unit_id}/questions", response_model=List[QuestionBankResponse])
def get_questions_by_unit(
    unit_id: int,
    difficulty: Optional[str] = Query(None),
    marks: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher", "student"))
):

    unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    query = db.query(QuestionBank).filter(
        QuestionBank.unit_id == unit_id
    )

    if difficulty:
        query = query.filter(QuestionBank.difficulty == difficulty)

    if marks:
        query = query.filter(QuestionBank.marks == marks)

    if search:
        query = query.filter(
            QuestionBank.question_text.ilike(f"%{search}%")
        )

    return query.order_by(QuestionBank.created_at.desc()).all()


# =========================================================
# 4️⃣ DELETE QUESTION (Teacher Only)
# =========================================================
@router.delete("/questions/{question_id}")
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):

    question = db.query(QuestionBank).filter(
        QuestionBank.id == question_id
    ).first()

    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    db.delete(question)
    db.commit()

    return {"message": "Question deleted successfully"}


# =========================================================
# 5️⃣ UNIT-WISE CSV UPLOAD (Teacher Only)
# =========================================================
@router.post("/units/{unit_id}/upload-csv")
def upload_csv_unit_wise(
    unit_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):

    unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files allowed")

    try:
        content = file.file.read().decode("utf-8")
        csv_reader = csv.DictReader(StringIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid CSV file")

    required_columns = {"topic_name", "question_text", "marks", "difficulty"}

    if not required_columns.issubset(set(csv_reader.fieldnames or [])):
        raise HTTPException(
            status_code=400,
            detail=f"CSV must contain columns: {required_columns}"
        )

    created_questions = 0

    for row in csv_reader:

        topic_name = (row.get("topic_name") or "").strip()
        question_text = (row.get("question_text") or "").strip()
        marks = row.get("marks")
        difficulty = (row.get("difficulty") or "").strip()

        if not topic_name or not question_text or not difficulty:
            continue

        try:
            marks = int(marks)
        except Exception:
            continue

        topic = db.query(Topic).filter(
            Topic.unit_id == unit_id,
            Topic.name == topic_name
        ).first()

        if not topic:
            topic = Topic(
                name=topic_name,
                unit_id=unit_id
            )
            db.add(topic)
            db.commit()
            db.refresh(topic)

        existing_question = db.query(QuestionBank).filter(
            QuestionBank.unit_id == unit_id,
            QuestionBank.topic_id == topic.id,
            QuestionBank.question_text == question_text
        ).first()

        if existing_question:
            continue

        question = QuestionBank(
            question_text=question_text,
            marks=marks,
            difficulty=difficulty,
            subject_id=unit.subject_id,
            unit_id=unit.id,
            topic_id=topic.id,
            created_by=current_user.id
        )

        db.add(question)
        created_questions += 1

    db.commit()

    return {
        "message": f"{created_questions} questions uploaded successfully"
    }