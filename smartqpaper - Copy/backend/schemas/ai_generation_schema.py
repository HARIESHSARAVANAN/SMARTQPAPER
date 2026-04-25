from pydantic import BaseModel
from typing import List


class AISection(BaseModel):
    section_name: str
    marks: int
    question_count: int
    difficulty: str


class AIGenerateRequest(BaseModel):
    subject: str
    topics: List[str]

    subject_id: int
    unit_id: int
    topic_id: int

    difficulty: str
    sections: List[AISection]
