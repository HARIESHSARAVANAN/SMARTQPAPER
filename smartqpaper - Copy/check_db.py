import sys
import os
sys.path.append(os.path.abspath('backend'))
from database import SessionLocal
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer

db = SessionLocal()

attempt = db.query(StudentExamAttempt).order_by(StudentExamAttempt.id.desc()).first()
if not attempt:
    print("No attempts found.")
else:
    print(f"Latest Attempt ID: {attempt.id}, Status: {attempt.status}, Score: {attempt.student_id}")
    answers = db.query(StudentExamAnswer).filter(StudentExamAnswer.attempt_id == attempt.id).all()
    for ans in answers:
        print(f"Q{ans.question_order} (ID: {ans.question_id}): Marks: {ans.marks_awarded}")
        print(f"Text: {ans.answer_text[:200]}...")
