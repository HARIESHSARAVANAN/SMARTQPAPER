import requests
import json

# Register test student and get token
email = "testhack5@example.com"
requests.post("http://localhost:8000/register", json={"name": "Test Hack", "email": email, "password": "pass", "role": "student"})
res = requests.post("http://localhost:8000/login", data={"username": email, "password": "pass"})
token = res.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# get exams
exams = requests.get("http://localhost:8000/student/exams/available", headers=headers).json()
if not exams:
    print("No exams")
    exit()
exam_id = exams[0]["exam_id"]
print("Target Exam ID:", exam_id)

# create attempt
att = requests.post(f"http://localhost:8000/student/exams/{exam_id}/attempt", headers=headers)
print("Attempt created:", att.status_code, att.text)
if att.status_code != 200:
    exit()
attempt_id = att.json()["attempt_id"]

# Try submitting! (This is what the frontend does)
# Wait, frontend does: POST /student/exams/{id}/submit where ID is ATTEMPT ID !!!
submit_url = f"http://localhost:8000/student/exams/{attempt_id}/submit"
payload = {
    "answers": [
        {"question_id": 1, "answer_text": "nil"}
    ]
}
submit_res = requests.post(submit_url, json=payload, headers=headers)
print("FrontEnd route test (Attempt ID in URL):", submit_res.status_code, submit_res.text)

# And what if replacing ID with EXAM ID?
submit_url_2 = f"http://localhost:8000/student/exams/{exam_id}/submit"
submit_res_2 = requests.post(submit_url_2, json=payload, headers=headers)
print("BackEnd route intended (Exam ID in URL):", submit_res_2.status_code, submit_res_2.text)
