from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from auth.dependencies import require_role
from models.question_bank import QuestionBank
from models.subject import Subject
from models.unit import Unit
from models.topic import Topic
from services.ollama_service import generate_question_paper
from schemas.ai_generation_schema import AIGenerateRequest

router = APIRouter()


# ---------------- DB ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =====================================================
# 🔥 AI GENERATE + AUTO SAVE (SAFE VERSION)
# =====================================================

@router.post("/ai-generate-paper")
def ai_generate_paper(
    request: AIGenerateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    # ✅ Validate subject/unit/topic
    subject = db.query(Subject).filter(Subject.id == request.subject_id).first()
    unit = db.query(Unit).filter(Unit.id == request.unit_id).first()
    topic = db.query(Topic).filter(Topic.id == request.topic_id).first()

    if not subject or not unit or not topic:
        raise HTTPException(
            status_code=400,
            detail="Invalid subject/unit/topic ID"
        )

    # 🔥 Generate from Ollama
    ai_result = generate_question_paper(
        subject=request.subject,
        topics=request.topics,
        sections=request.sections
    )

    # =====================================================
    # 🔥 HANDLE MULTIPLE POSSIBLE AI STRUCTURES
    # =====================================================

    sections_data = []

    # Case 1: {"paper": {"sections": [...]}}
    if isinstance(ai_result, dict) and "paper" in ai_result:
        sections_data = ai_result["paper"].get("sections", [])

    # Case 2: {"sections": [...]}
    elif isinstance(ai_result, dict) and "sections" in ai_result:
        sections_data = ai_result.get("sections", [])

    else:
        raise HTTPException(
            status_code=500,
            detail="AI response format invalid"
        )

    # =====================================================
    # 🔥 SAVE INTO QUESTION BANK
    # =====================================================

    for section in sections_data:
        for question in section.get("questions", []):

            new_question = QuestionBank(
                question_text=question.get("question_text"),
                marks=question.get("marks"),
                difficulty=request.difficulty,
                subject_id=request.subject_id,
                unit_id=request.unit_id,
                topic_id=request.topic_id,
                created_by=current_user.id,
                source_file="AI_GENERATED"
            )

            db.add(new_question)

    db.commit()

    return {
        "message": "AI paper generated and saved to Question Bank",
        "generated_sections": len(sections_data),
        "ai_response": ai_result
    }
