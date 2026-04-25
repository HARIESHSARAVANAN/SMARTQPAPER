from pydantic import BaseModel, field_validator


class TopicCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Topic name cannot be empty")
        return value


class TopicResponse(BaseModel):
    id: int
    name: str
    unit_id: int

    class Config:
        from_attributes = True