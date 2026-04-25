import ollama
import json

def generate_ai_questions(topic_name, count, marks, difficulty):
    
    prompt = f"""
    Generate {count} questions about {topic_name}.

    Return ONLY valid JSON in this format:

    [
      {{
        "question_text": "...",
        "marks": {marks},
        "difficulty": "{difficulty}"
      }}
    ]

    No explanation. No extra text.
    """

    response = ollama.chat(
        model="gpt-oss:120b-cloud",
        messages=[{"role": "user", "content": prompt}]
    )

    content = response["message"]["content"]

    return json.loads(content)
