import sys
import os
import json

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
from database import SessionLocal
from models.student_exam_attempt import StudentExamAttempt
from models.student_exam_answer import StudentExamAnswer

db = SessionLocal()

ans = db.query(StudentExamAnswer).filter(StudentExamAnswer.attempt_id == 11).all()
for a in ans:
   print(f"Q{a.question_id} Marks: {a.marks_awarded}")
   try:
      resp = json.loads(a.answer_text)
      print(f"Code: {resp.get('code','')} Text: {resp.get('text','')}")
   except:
      pass
   # wait, feedback isn't stored in StudentExamAnswer! It's just marks_awarded!
   # Wait, where is LLM feedback stored?
   print(f"DB Marks Awaded:", a.marks_awarded)

print("Checking Ollama connection manually...")
import requests
try:
   res = requests.get("http://localhost:11434/")
   print("Ollama running:", res.status_code, res.text)
   res2 = requests.post("http://localhost:11434/api/generate", json={"model": "gpt-oss:120b-cloud", "prompt": "hi", "stream": False})
   print("Ollama generation:", res2.status_code, res2.text)
except Exception as e:
   print("Ollama connection failed:", str(e))
