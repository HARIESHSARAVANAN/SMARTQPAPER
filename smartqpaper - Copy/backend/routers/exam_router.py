from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import datetime
import random

from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import A4

from database import SessionLocal
from models.exam import Exam
from models.subject import Subject
from models.unit import Unit
from models.question_bank import QuestionBank

from schemas.exam_schema import (
    ExamCreate,
    ExamResponse,
    ExamOverviewResponse,
    ExamDetailResponse,
    ExamPreviewResponse,
    SectionPreview,
    QuestionPreview
)

from auth.dependencies import require_role

router = APIRouter()

# =====================================================
# PREVIEW LOCK MEMORY
# =====================================================

generated_previews = {}

# =====================================================
# DB Dependency
# =====================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =====================================================
# TEMPLATE CONFIG
# =====================================================

TEMPLATE_CONFIG = {
    "CAT1": {"units": [1, 2], "total_marks": 100},
    "CAT2": {"units": [3, 4], "total_marks": 100},
    "SEM": {"units": [1, 2, 3, 4, 5], "total_marks": 100},
}

# =====================================================
# STATUS CALCULATION
# =====================================================

def calculate_status(exam: Exam):
    now = datetime.utcnow()

    if not exam.start_time or not exam.end_time:
        return "Upcoming"

    if now < exam.start_time:
        return "Upcoming"
    elif exam.start_time <= now <= exam.end_time:
        return "Live"

    return "Completed"

# =====================================================
# CREATE EXAM (Teacher Only)
# =====================================================

@router.post("/exams", response_model=ExamResponse)
def create_exam(
    exam: ExamCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):

    subject = db.query(Subject).filter(
        Subject.id == exam.subject_id
    ).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    if exam.end_time <= exam.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")

    if exam.template_type not in TEMPLATE_CONFIG:
        raise HTTPException(status_code=400, detail="Invalid template type")

    new_exam = Exam(
        exam_name=exam.exam_name.strip(),
        template_type=exam.template_type,
        subject_id=exam.subject_id,
        duration=exam.duration,
        start_time=exam.start_time,
        end_time=exam.end_time,
        created_by=current_user.id
    )

    db.add(new_exam)
    db.commit()
    db.refresh(new_exam)

    return ExamResponse(
        id=new_exam.id,
        exam_name=new_exam.exam_name,
        template_type=new_exam.template_type,
        subject_id=new_exam.subject_id,
        duration=new_exam.duration,
        start_time=new_exam.start_time,
        end_time=new_exam.end_time,
        created_at=new_exam.created_at,
        status=calculate_status(new_exam),
        total_marks=TEMPLATE_CONFIG[new_exam.template_type]["total_marks"]
    )

# =====================================================
# GET ALL EXAMS (Teacher + Student)
# =====================================================

@router.get("/exams", response_model=ExamOverviewResponse)
def get_exam_overview(
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student", "admin"))
):

    exams = db.query(Exam).filter(Exam.deleted_at.is_(None)).all()

    upcoming, live, completed = [], [], []

    for exam in exams:

        data = ExamResponse(
            id=exam.id,
            exam_name=exam.exam_name,
            template_type=exam.template_type,
            subject_id=exam.subject_id,
            duration=exam.duration,
            start_time=exam.start_time,
            end_time=exam.end_time,
            created_at=exam.created_at,
            status=calculate_status(exam),
            total_marks=TEMPLATE_CONFIG[exam.template_type]["total_marks"]
        )

        status = calculate_status(exam)

        if status == "Upcoming":
            upcoming.append(data)

        elif status == "Live":
            live.append(data)

        else:
            completed.append(data)

    return {
        "upcoming": upcoming,
        "live": live,
        "completed": completed
    }

# =====================================================
# GET EXAM DETAIL (Teacher + Student)
# =====================================================

@router.get("/exams/{exam_id}", response_model=ExamDetailResponse)
def get_exam_detail(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student", "admin"))
):

    exam = db.query(Exam).filter(
        Exam.id == exam_id,
        Exam.deleted_at.is_(None)
    ).first()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    return ExamDetailResponse(
        id=exam.id,
        exam_name=exam.exam_name,
        template_type=exam.template_type,
        subject_id=exam.subject_id,
        duration=exam.duration,
        start_time=exam.start_time,
        end_time=exam.end_time,
        created_at=exam.created_at,
        status=calculate_status(exam),
        total_marks=TEMPLATE_CONFIG[exam.template_type]["total_marks"]
    )

# =====================================================
# DELETE EXAM (Teacher Only)
# =====================================================

@router.delete("/exams/{exam_id}")
def delete_exam(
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

    exam.deleted_at = datetime.utcnow()
    db.commit()

    return {"message": "Exam deleted successfully"}

# =====================================================
# FETCH QUESTION
# =====================================================

def fetch_single(db, subject_id, unit_number, marks, used_ids):

    questions = (
        db.query(QuestionBank)
        .join(Unit, QuestionBank.unit_id == Unit.id)
        .filter(
            QuestionBank.subject_id == subject_id,
            Unit.unit_number == unit_number,
            QuestionBank.marks == marks
        )
        .all()
    )

    questions = [q for q in questions if q.id not in used_ids]

    if not questions:
        raise HTTPException(
            status_code=400,
            detail=f"Not enough {marks} mark questions in Unit {unit_number}"
        )

    q = random.choice(questions)
    used_ids.add(q.id)

    return q

# =====================================================
# PREVIEW ENGINE (Teacher + Student)
# =====================================================

@router.get("/exams/{exam_id}/preview", response_model=ExamPreviewResponse)
def preview_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher", "student"))
):

    if exam_id in generated_previews:
        return generated_previews[exam_id]

    exam = db.query(Exam).filter(
        Exam.id == exam_id,
        Exam.deleted_at.is_(None)
    ).first()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    if exam.template_type == "CAT1":
        units = [1, 2]
        rules = [(1,1),(1,1),(1,2),(2,2),(2,2)]

    elif exam.template_type == "CAT2":
        units = [3, 4]
        rules = [(3,3),(3,3),(3,4),(4,4),(4,4)]

    else:
        raise HTTPException(status_code=400, detail="SEM preview not implemented yet")

    used_ids = set()
    sections = []

    # PART A
    part_a = []
    q_no = 1

    for unit in units:
        for _ in range(5):

            q = fetch_single(db, exam.subject_id, unit, 2, used_ids)

            part_a.append(
                QuestionPreview(
                    id=q.id,
                    question_text=f"Q{q_no}. {q.question_text}",
                    marks=2,
                    unit_number=unit
                )
            )

            q_no += 1

    sections.append(SectionPreview(section_name="Part A", questions=part_a))

    # PART B
    part_b = []
    q_no = 11

    for u1, u2 in rules:

        q1 = fetch_single(db, exam.subject_id, u1, 13, used_ids)
        q2 = fetch_single(db, exam.subject_id, u2, 13, used_ids)

        text = (
            f"Q{q_no}. (a) {q1.question_text}\n"
            f"     OR\n"
            f"     (b) {q2.question_text}"
        )

        part_b.append(
            QuestionPreview(
                id=q1.id,
                question_text=text,
                marks=13,
                unit_number=u1
            )
        )

        q_no += 1

    sections.append(SectionPreview(section_name="Part B", questions=part_b))

    # PART C
    q1 = fetch_single(db, exam.subject_id, units[0], 15, used_ids)
    q2 = fetch_single(db, exam.subject_id, units[1], 15, used_ids)

    text = (
        f"Q16. (a) {q1.question_text}\n"
        f"     OR\n"
        f"     (b) {q2.question_text}"
    )

    sections.append(
        SectionPreview(
            section_name="Part C",
            questions=[
                QuestionPreview(
                    id=q1.id,
                    question_text=text,
                    marks=15,
                    unit_number=units[0]
                )
            ]
        )
    )

    preview = ExamPreviewResponse(
        exam_id=exam.id,
        exam_name=exam.exam_name,
        template_type=exam.template_type,
        total_marks=100,
        duration=exam.duration,
        sections=sections
    )

    generated_previews[exam_id] = preview
    return preview

# =====================================================
# PDF DOWNLOAD (Teacher Only)
# =====================================================

@router.get("/exams/{exam_id}/download")
def download_pdf(
    exam_id: int,
    current_user=Depends(require_role("teacher"))
):

    if exam_id not in generated_previews:
        raise HTTPException(status_code=400, detail="Generate preview first")

    preview = generated_previews[exam_id]

    file_path = f"exam_{exam_id}.pdf"
    doc = SimpleDocTemplate(file_path, pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()

    elements.append(Paragraph("SRM Valliammai Engineering College", styles["Heading1"]))
    elements.append(Spacer(1, 12))
    elements.append(Paragraph(preview.exam_name, styles["Heading2"]))
    elements.append(Spacer(1, 12))

    elements.append(
        Paragraph(
            f"Template: {preview.template_type} | Total Marks: {preview.total_marks}",
            styles["Normal"]
        )
    )

    elements.append(Spacer(1, 24))

    for section in preview.sections:

        elements.append(Paragraph(section.section_name, styles["Heading3"]))
        elements.append(Spacer(1, 12))

        for q in section.questions:

            for line in q.question_text.split("\n"):
                elements.append(Paragraph(line, styles["Normal"]))
                elements.append(Spacer(1, 6))

            elements.append(Spacer(1, 10))

    doc.build(elements)

    return FileResponse(file_path, media_type="application/pdf", filename=file_path)