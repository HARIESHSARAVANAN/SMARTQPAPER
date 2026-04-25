import requests
import json
import time

import random

# 1. Register and Login to get JWT
user_email = f"teststudent{random.randint(1000,9999)}@example.com"
reg_data = {"name": "Test Student", "email": user_email, "password": "password123", "role": "student"}
res_reg = requests.post("http://localhost:8000/register", json=reg_data)

login_data = {"username": user_email, "password": "password123"}
print(f"Logging in as {user_email}...")
res_login = requests.post("http://localhost:8000/login", data=login_data)

token = res_login.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}
print("Login successful! Token acquired.")

# 2. Start Exam
exam_id = 1
print(f"Starting Exam ID {exam_id}...")
res_start = requests.post(f"http://localhost:8000/student/exams/{exam_id}/start", headers=headers)
if res_start.status_code != 200:
   print("Failed to start exam...", res_start.text)
   # fallback to exam 2
   exam_id = 2
   res_start = requests.post(f"http://localhost:8000/student/exams/{exam_id}/start", headers=headers)
print("Started exam:", res_start.status_code)


# 3. Submit Exam Answers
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

print("Submitting Multimodal Exam payload...")
res_sub = requests.post(f"http://localhost:8000/student/exams/{exam_id}/submit", json={"answers": answers_payload}, headers=headers)
print("Submit Status:", res_sub.status_code, res_sub.text)

print("Waiting 15 seconds for strict LLM evaluation to complete locally...")
time.sleep(15)

# 4. Check Results
res_results = requests.get(f"http://localhost:8000/results/{exam_id}", headers={"Authorization": f"Bearer {token}"})
print("Final Evaluation Data:")
print(json.dumps(res_results.json(), indent=2))
