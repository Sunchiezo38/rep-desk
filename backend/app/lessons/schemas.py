from pydantic import BaseModel


class LessonCreate(BaseModel):
    student_id: str | None = None
    title: str | None = None
    topic: str | None = None


class LessonResponse(BaseModel):
    id: str
    title: str | None
    topic: str | None
    status: str
    invite_token: str
    student_id: str | None
    created_at: str


class LessonListItem(BaseModel):
    id: str
    title: str | None
    status: str
    created_at: str
