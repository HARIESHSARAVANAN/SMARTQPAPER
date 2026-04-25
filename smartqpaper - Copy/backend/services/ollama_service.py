import ollama
import json


def generate_question_paper(subject, topics, sections):

    prompt = f"""
You are a university professor.

Generate a structured question paper.

Subject: {subject}

Topics:
{", ".join(topics)}

Sections:
{sections}

Return strictly JSON format:

{{
  "sections": [
    {{
      "section_name": "Part A",
      "questions": [
        {{
          "question_text": "...",
          "marks": 2
        }}
      ]
    }}
  ]
}}
"""

    response = ollama.chat(
        model="gpt-oss:120b-cloud",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    try:
        return json.loads(response["message"]["content"])
    except:
        return {"raw_output": response["message"]["content"]}
