from pydantic import BaseModel, field_validator


class UnitCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Unit name cannot be empty")
        return value


class UnitResponse(BaseModel):
    id: int
    name: str
    subject_id: int

    class Config:
        from_attributes = True