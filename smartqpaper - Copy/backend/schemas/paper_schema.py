from pydantic import BaseModel
from typing import List


class PartConfig(BaseModel):
    part_name: str
    marks_per_question: int
    number_of_questions: int


class PaperGenerateRequest(BaseModel):
    subject_id: int
    unit_ids: List[int]
    topic_ids: List[int]
    parts: List[PartConfig]
