from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from auth.dependencies import require_role

from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from models.question_bank import QuestionBank

import requests

router = APIRouter(prefix="/ai", tags=["AI"])


# ===============================
# DB CONNECTION
# ===============================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ===============================
# AI RESULT CHAT
# ===============================

@router.post("/result-feedback")
def ask_ai_about_result(
    payload: dict, 
    db: Session = Depends(get_db),
    current_user = Depends(require_role("student"))
):

    exam_id = payload.get("exam_id")
    student_question = payload.get("question")
    history = payload.get("history", [])

    if not exam_id:
        return {"response": "Exam id missing"}

    # ===============================
    # FIND STUDENT ATTEMPT
    # ===============================

    attempt = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.exam_id == exam_id,
        StudentExamAttempt.student_id == current_user.id
    ).order_by(StudentExamAttempt.id.desc()).first()

    if not attempt:
        return {"response": "Exam attempt not found"}

    # ===============================
    # GET ANSWERS + QUESTIONS
    # ===============================

    answers = db.query(StudentExamAnswer, QuestionBank).join(
        QuestionBank,
        StudentExamAnswer.question_id == QuestionBank.id
    ).filter(
        StudentExamAnswer.attempt_id == attempt.id
    ).all()

    context = ""

    for i, (ans, q) in enumerate(answers):

        context += f"""
Question {i+1}
Question: {q.question_text}
Student Answer: {ans.answer_text}
Marks: {ans.marks_awarded}/{q.marks}
"""

    # ===============================
    # FORMAT HISTORY
    # ===============================
    
    history_str = ""
    for msg in history[-6:]: # Keep last 6 interactions
        role = "Student" if msg.get("role") == "user" else "AI"
        history_str += f"{role}: {msg.get('content')}\n"

    # ===============================
    # SHORT AI PROMPT
    # ===============================

    prompt = f"""
You are an AI exam feedback assistant helping a student understand their score.

Exam answers provided by the student:
{context}

Previous Conversation Context:
{history_str}

Student's Latest Question:
{student_question}

Rules:
- Give a SHORT answer (max 3-4 sentences).
- If they ask why they failed, precisely look at the "Marks" above.
- Be extremely encouraging and direct.
"""

    # ===============================
    # CALL LOCAL LLM (OLLAMA)
    # ===============================

    try:

        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "moondream",
                "prompt": prompt,
                "stream": False,
                "options": {
                    "num_predict": 200,
                    "temperature": 0.4
                }
            },
            timeout=120
        )

        data = response.json()

        ai_text = data.get("response", "").strip()

        if not ai_text:
            ai_text = "AI could not generate feedback based on the exact query."

        return {
            "response": ai_text
        }

    except Exception as e:

        return {
            "response": f"AI server error: {str(e)}"
        }