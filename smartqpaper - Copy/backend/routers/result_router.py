from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from auth.dependencies import require_role

from models.exam import Exam
from models.user import User
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from models.question_bank import QuestionBank


router = APIRouter(prefix="/results", tags=["Results"])


# ================= DB Dependency =================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =================================================
# API 1 — GET STUDENT RESULTS
# =================================================

@router.get("")
def get_student_results(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):

    student_id = current_user.id

    attempts = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.student_id == student_id,
        StudentExamAttempt.status.in_(["submitted", "evaluated"])
    ).all()

    results = []

    for attempt in attempts:

        exam = db.query(Exam).filter(
            Exam.id == attempt.exam_id
        ).first()

        if not exam:
            continue

        answers = db.query(StudentExamAnswer, QuestionBank).join(
            QuestionBank,
            StudentExamAnswer.question_id == QuestionBank.id
        ).filter(
            StudentExamAnswer.attempt_id == attempt.id
        ).all()

        student_score = sum(a.marks_awarded or 0 for a, q in answers)
        total_marks = sum(q.marks for a, q in answers)

        if attempt.status == "submitted":
            status = "Pending"
            student_score = 0
        else:
            status = "Pass" if total_marks > 0 and student_score >= total_marks * 0.5 else "Fail"

        results.append({
            "exam_id": exam.id,
            "exam_name": exam.exam_name,
            "pattern": exam.template_type,
            "total_marks": total_marks,
            "student_score": student_score,
            "status": status
        })

    return results


# =================================================
# API 2 — RESULT DETAIL
# =================================================

@router.get("/{exam_id}")
def get_result_detail(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):

    student_id = current_user.id

    attempt = db.query(StudentExamAttempt).filter(
        StudentExamAttempt.student_id == student_id,
        StudentExamAttempt.exam_id == exam_id,
        StudentExamAttempt.status.in_(["submitted", "evaluated"])
    ).first()

    if not attempt:
        raise HTTPException(status_code=404, detail="Result not found")

    exam = db.query(Exam).filter(
        Exam.id == exam_id
    ).first()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    answers = db.query(StudentExamAnswer, QuestionBank).join(
        QuestionBank,
        StudentExamAnswer.question_id == QuestionBank.id
    ).filter(
        StudentExamAnswer.attempt_id == attempt.id
    ).order_by(StudentExamAnswer.question_order).all()

    questions = []
    student_score = 0
    total_marks = 0

    for ans, question in answers:

        marks_obtained = ans.marks_awarded or 0
        max_marks = question.marks

        student_score += marks_obtained
        total_marks += max_marks

        questions.append({
            "question_no": ans.question_order,
            "marks_obtained": marks_obtained,
            "max_marks": max_marks
        })

    if attempt.status == "submitted":
        status = "Pending"
        student_score = 0
    else:
        status = "Pass" if total_marks > 0 and student_score >= total_marks * 0.5 else "Fail"

    return {
        "exam_name": exam.exam_name,
        "pattern": exam.template_type,
        "total_marks": total_marks,
        "student_score": student_score,
        "status": status,
        "questions": questions
    }