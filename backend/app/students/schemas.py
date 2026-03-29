from pydantic import BaseModel


class StudentCreate(BaseModel):
    name: str
    contact: str | None = None
    grade: str | None = None
    notes: str | None = None


class StudentResponse(BaseModel):
    id: str
    name: str
    contact: str | None
    grade: str | None
    notes: str | None
