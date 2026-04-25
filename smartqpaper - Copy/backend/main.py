from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base


# =====================================================
# 🔥 IMPORT MODELS (IMPORTANT FOR SQLALCHEMY)
# =====================================================

# Core models
from models import user
from models import exam
from models import subject
from models import unit
from models import topic
from models import question_bank

# Generated exam models
from models import generated_paper
from models import generated_paper_question

# Student exam models
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer


# =====================================================
# 🔥 IMPORT ROUTERS
# =====================================================

from routers import user_router
from routers import exam_router
from routers import student_router
from routers import teacher_router
from routers import question_bank_router
from routers import subject_router
from routers import unit_router
from routers import topic_router
from routers import generation_router
from routers import paper_router
from routers import ai_generation_router
from routers import student_exam_router
from routers import evaluation_router
from routers import result_router
from routers import dashboard_router
from routers import student_dashboard_router
from routers import ai_router
# =====================================================
# 🚀 FASTAPI APP
# =====================================================

app = FastAPI(
    title="SmartQPaper API",
    description="AI Powered Exam Generation and Evaluation System",
    version="2.0"
)


# =====================================================
# 🌍 CORS CONFIGURATION
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# 🗄 CREATE DATABASE TABLES
# =====================================================

Base.metadata.create_all(bind=engine)


# =====================================================
# 🔗 INCLUDE ROUTERS
# =====================================================

# Authentication
app.include_router(user_router.router)

# Teacher routes
app.include_router(teacher_router.router)

# Subjects & syllabus
app.include_router(subject_router.router)
app.include_router(unit_router.router)
app.include_router(topic_router.router)

# Question bank
app.include_router(question_bank_router.router)

# Exam creation
app.include_router(exam_router.router)
app.include_router(paper_router.router)

# AI question generation
app.include_router(ai_generation_router.router)
app.include_router(generation_router.router)

# Student exam system
app.include_router(student_router.router)
app.include_router(student_exam_router.router)
app.include_router(ai_router.router)

# Evaluation system
app.include_router(evaluation_router.router)

#Results system
app.include_router(result_router.router)
app.include_router(dashboard_router.router)
app.include_router(student_dashboard_router.router)

# =====================================================
# ROOT ENDPOINT
# =====================================================

@app.get("/")
def read_root():
    return {
        "message": "SmartQPaper Backend Running Successfully 🚀"
    }