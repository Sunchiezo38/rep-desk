import secrets
import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.lessons.models import Lesson, Board, BoardPage


def _generate_invite_token() -> str:
    return secrets.token_urlsafe(32)


async def create_lesson(db: AsyncSession, teacher_id: uuid.UUID, title: str | None, topic: str | None, student_id: str | None) -> Lesson:
    lesson = Lesson(
        teacher_id=teacher_id,
        title=title or "Untitled Lesson",
        topic=topic,
        student_id=uuid.UUID(student_id) if student_id else None,
        invite_token=_generate_invite_token(),
    )
    db.add(lesson)
    await db.flush()

    board = Board(lesson_id=lesson.id)
    db.add(board)
    await db.flush()

    page = BoardPage(board_id=board.id, page_number=1)
    db.add(page)

    await db.commit()
    await db.refresh(lesson)
    return lesson


async def list_lessons(db: AsyncSession, teacher_id: uuid.UUID) -> list[Lesson]:
    result = await db.execute(
        select(Lesson).where(Lesson.teacher_id == teacher_id).order_by(Lesson.created_at.desc())
    )
    return list(result.scalars().all())


async def get_lesson(db: AsyncSession, lesson_id: uuid.UUID, teacher_id: uuid.UUID) -> Lesson | None:
    result = await db.execute(select(Lesson).where(Lesson.id == lesson_id, Lesson.teacher_id == teacher_id))
    return result.scalar_one_or_none()


async def start_lesson(db: AsyncSession, lesson: Lesson) -> Lesson:
    lesson.status = "active"
    lesson.started_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(lesson)
    return lesson


async def end_lesson(db: AsyncSession, lesson: Lesson) -> Lesson:
    lesson.status = "completed"
    lesson.ended_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(lesson)
    return lesson


async def delete_lesson(db: AsyncSession, lesson: Lesson) -> None:
    await db.delete(lesson)
    await db.commit()
