from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
import json

from database import SessionLocal
from auth.dependencies import require_role

from models.exam import Exam
from models.user import User
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from models.question_bank import QuestionBank

from services.llm_evaluator import evaluate_answer


router = APIRouter(prefix="/evaluation", tags=["Evaluation"])


# ================= DB Dependency =================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =================================================
# API 1 — GET COMPLETED EXAMS
# =================================================

@router.get("/exams")
def get_completed_exams(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "admin"))
):

    exams = db.query(Exam).all()

    results = []

    for exam in exams:

        if exam.end_time is None:
            continue

        submissions = db.query(StudentExamAttempt).filter(
            StudentExamAttempt.exam_id == exam.id,
            StudentExamAttempt.status.in_(["submitted", "evaluated"])
        ).count()

        if submissions == 0:
            continue

        results.append({
            "exam_id": exam.id,
            "exam_name": exam.exam_name,
            "pattern": exam.template_type,
            "submissions": submissions
        })

    return results


# =================================================
# API 2 — GET STUDENT SUBMISSIONS
# =================================================

@router.get("/exams/{exam_id}/submissions")
def get_exam_submissions(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "admin"))
):

    attempts = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.exam_id == exam_id,
        StudentExamAttempt.status.in_(["submitted", "evaluated"])
    ).all()

    results = []

    for attempt in attempts:

        student = db.query(User).filter(
            User.id == attempt.student_id
        ).first()

        total_mark = db.query(func.sum(StudentExamAnswer.marks_awarded)).filter(
            StudentExamAnswer.attempt_id == attempt.id
        ).scalar() or 0

        # Essential fix to send actual `null` back to frontend if not evaluated yet
        results.append({
            "submission_id": attempt.id,
            "student_name": student.name if student else "Unknown",
            "current_mark": total_mark if attempt.status == "evaluated" else None,
            "total_mark": 100,
            "status": attempt.status
        })

    return results


# =================================================
# API 3 — ANALYZE SUBMISSION (LLM VERSION)
# =================================================

@router.post("/submission/{submission_id}/analyze")
def analyze_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    attempt = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.id == submission_id
    ).first()

    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")

    answers = db.query(StudentExamAnswer).filter(
        StudentExamAnswer.attempt_id == submission_id
    ).all()

    if not answers:
        raise HTTPException(status_code=404, detail="Answers not found")

    total_marks = 0

    for answer in answers:

        question = db.query(QuestionBank).filter(
            QuestionBank.id == answer.question_id
        ).first()

        if not question:
            continue

        student_answer = answer.answer_text or ""

        # =========================================
        # FIX: NIL ANSWER SHOULD GIVE 0 MARKS
        # =========================================

        normalized = student_answer.strip().lower()

        if normalized == "nil":
            score = 0

        else:
            final_text_prompt = student_answer.strip()
            image_b64 = None

            try:
                parsed = json.loads(student_answer)
                if isinstance(parsed, dict) and any(k in parsed for k in ["text", "code", "voiceTranscript", "image"]):
                    parts = []
                    if parsed.get("text"): 
                        parts.append(f"Text Answer:\n{parsed['text']}")
                    if parsed.get("code"): 
                        parts.append(f"Code Snippet:\n{parsed['code']}")
                    if parsed.get("voiceTranscript"): 
                        parts.append(f"Spoken Explanation (Transcript):\n{parsed['voiceTranscript']}")
                    
                    raw_img = parsed.get("image", "")
                    if raw_img and "base64," in raw_img:
                        image_b64 = raw_img.split("base64,")[1]
                        
                    if parts:
                        final_text_prompt = "\n\n".join(parts)
                    elif image_b64:
                        final_text_prompt = "Please evaluate the attached image/diagram for absolute technical correctness."
                    else:
                        final_text_prompt = "No text provided."

            except Exception:
                pass

            result = evaluate_answer(
                question.question_text,
                question.marks,
                final_text_prompt,
                image_b64
            )

            score = result["marks_awarded"]

            # Safety limits
            if score > question.marks:
                score = question.marks

            if score < 0:
                score = 0

        answer.marks_awarded = score
        total_marks += score
        
    attempt.status = "evaluated"

    db.commit()

    return {
        "total_marks": total_marks,
        "feedback": "AI evaluation completed"
    }