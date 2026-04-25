import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"

# Recommended local multimodal model (supports text + image arrays)
# If local evaluation fails, ensure you have pulled it: `ollama run moondream`
MODEL_NAME = "moondream"


def evaluate_answer(question, max_marks, student_answer, image_b64=None):

    prompt = f"""
You are an AI exam evaluator.

Evaluate the student's answer strictly.

Question:
{question}

Student Answer:
{student_answer}

Maximum Marks: {max_marks}

Evaluation rules:
- Give marks based on correctness
- Check explanation quality
- Check key concept coverage
- If answer is empty give 0
- If an image/diagram is attached, examine it for technical accuracy.

Return ONLY valid JSON.

Format:

{{
 "marks_awarded": number,
 "feedback": "short explanation"
}}
"""

    try:
        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.2
            }
        }
        
        if image_b64:
            payload["images"] = [image_b64]

        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=120
        )

        data = response.json()

        llm_output = data.get("response", "").strip()

        try:
            parsed = json.loads(llm_output)

            marks = parsed.get("marks_awarded", 0)
            feedback = parsed.get("feedback", "")

            if marks > max_marks:
                marks = max_marks

            return {
                "marks_awarded": marks,
                "feedback": feedback
            }

        except Exception:

            # fallback parsing failure
            return {
                "marks_awarded": int(max_marks * 0.5),
                "feedback": "LLM output parsing failed"
            }

    except Exception as e:

        return {
            "marks_awarded": 0,
            "feedback": f"LLM evaluation error: {str(e)}"
        }