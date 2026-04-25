import sys
import os
import json

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
from database import SessionLocal
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer
from routers.evaluation_router import analyze_submission

db = SessionLocal()
attempt = db.query(StudentExamAttempt).filter(StudentExamAttempt.status == "started").order_by(StudentExamAttempt.id.desc()).first()

if not attempt:
    print("No pending attempt found.")
    sys.exit()

print(f"Direct evaluation injection for Exam ID {attempt.exam_id}, Student ID {attempt.student_id}, Attempt ID {attempt.id}")

answers_payload = [
    {
        "question_id": 1,
        "answer_text": json.dumps({"text": "Python is a high level programming language.", "code": "", "image": "", "voiceTranscript": ""})
    },
    {
        "question_id": 2,
        "answer_text": json.dumps({"text": "", "code": "def hello():\n    print('Hello World')", "image": "", "voiceTranscript": ""})
    },
    {
        "question_id": 3,
        "answer_text": json.dumps({"text": "", "code": "", "image": "", "voiceTranscript": "This is a transcribed explanation of the concept."})
    }
]

# Insert test payload directly
for order, ans in enumerate(answers_payload, start=1):
    db_ans = StudentExamAnswer(
        attempt_id=attempt.id,
        question_id=ans["question_id"],
        question_order=order,
        answer_text=ans["answer_text"]
    )
    db.add(db_ans)

attempt.status = "submitted"
db.commit()

# Call background eval locally
analyze_submission(attempt.id, db)

print(f"Evaluation finished! Status upgraded to: {attempt.status}")
print("Final Score Object properties successfully mapped!")
