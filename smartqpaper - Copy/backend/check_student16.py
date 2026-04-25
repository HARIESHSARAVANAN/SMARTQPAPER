import sys
import os
import json

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
from database import SessionLocal
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from models.user import User

db = SessionLocal()

student = db.query(User).filter(User.email == "student16@test.com").first()
if not student:
   print("Student not found")
   exit()

attempt = db.query(StudentExamAttempt).filter(StudentExamAttempt.student_id == student.id).order_by(StudentExamAttempt.id.desc()).first()
if not attempt:
   print("No attempt found for student 16")
   exit()

print(f"Latest Attempt ID: {attempt.id}, Status: {attempt.status}")

answers = db.query(StudentExamAnswer).filter(StudentExamAnswer.attempt_id == attempt.id).all()
for a in answers:
   print(f"--- Q{a.question_order} (ID {a.question_id}) ---")
   try:
       parsed = json.loads(a.answer_text)
       print(f"Text: {repr(parsed.get('text', ''))}")
       print(f"Code: {repr(parsed.get('code', ''))}")
       print(f"Voice: {repr(parsed.get('voiceTranscript', ''))}")
       print(f"Image: length {len(parsed.get('image', ''))}")
   except Exception as e:
       print(f"Raw answer: {a.answer_text}")
