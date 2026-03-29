import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database import get_db
from app.dependencies import get_current_user
from app.auth.models import User
from app.lessons import service, schemas

router = APIRouter()


def _to_response(lesson) -> schemas.LessonResponse:
    return schemas.LessonResponse(
        id=str(lesson.id),
        title=lesson.title,
        topic=lesson.topic,
        status=lesson.status,
        invite_token=lesson.invite_token,
        student_id=str(lesson.student_id) if lesson.student_id else None,
        created_at=lesson.created_at.isoformat(),
    )


@router.post("", response_model=schemas.LessonResponse)
async def create_lesson(body: schemas.LessonCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lesson = await service.create_lesson(db, user.id, body.title, body.topic, body.student_id)
    return _to_response(lesson)


@router.get("", response_model=list[schemas.LessonListItem])
async def list_lessons(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lessons = await service.list_lessons(db, user.id)
    return [schemas.LessonListItem(id=str(l.id), title=l.title, status=l.status, created_at=l.created_at.isoformat()) for l in lessons]


@router.get("/{lesson_id}", response_model=schemas.LessonResponse)
async def get_lesson(lesson_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lesson = await service.get_lesson(db, uuid.UUID(lesson_id), user.id)
    if not lesson:
        raise HTTPException(404, "Lesson not found")
    return _to_response(lesson)


@router.post("/{lesson_id}/start", response_model=schemas.LessonResponse)
async def start_lesson(lesson_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lesson = await service.get_lesson(db, uuid.UUID(lesson_id), user.id)
    if not lesson:
        raise HTTPException(404)
    lesson = await service.start_lesson(db, lesson)
    return _to_response(lesson)


@router.post("/{lesson_id}/end", response_model=schemas.LessonResponse)
async def end_lesson(lesson_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lesson = await service.get_lesson(db, uuid.UUID(lesson_id), user.id)
    if not lesson:
        raise HTTPException(404)
    lesson = await service.end_lesson(db, lesson)
    return _to_response(lesson)


@router.delete("/{lesson_id}")
async def delete_lesson(lesson_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    lesson = await service.get_lesson(db, uuid.UUID(lesson_id), user.id)
    if not lesson:
        raise HTTPException(404)
    if lesson.status != "draft":
        raise HTTPException(400, "Can only delete draft lessons")
    await service.delete_lesson(db, lesson)
    return {"ok": True}
