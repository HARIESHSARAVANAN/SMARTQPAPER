import requests
import json

import random
email = f"testteacher{random.randint(100,999)}@example.com"
requests.post("http://localhost:8000/register", json={"name": "Test Teacher", "email": email, "password": "password123", "role": "teacher"})

login_data = {"username": email, "password": "password123"}
res_login = requests.post("http://localhost:8000/login", data=login_data)

token = res_login.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# Get submissions to find our submission ID
res_exams = requests.get("http://localhost:8000/evaluation/exams/1/submissions", headers=headers)
print("Submissions:", res_exams.text)

submissions = res_exams.json()
# Find the pending one for eval
for sub in submissions:
    if sub["status"] == "submitted":
        print(f"Force analyzing submission {sub['submission_id']}")
        res_analyze = requests.post(f"http://localhost:8000/evaluation/submission/{sub['submission_id']}/analyze", headers=headers)
        print("Analyze Result:", res_analyze.status_code, res_analyze.text)

print("Check actual scores...")
# Now just check evaluations again
res_exams2 = requests.get("http://localhost:8000/evaluation/exams/1/submissions", headers=headers)
print("Final Submissions:", json.dumps(res_exams2.json(), indent=2))
