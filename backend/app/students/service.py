import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.students.models import Student


async def create_student(db: AsyncSession, teacher_id: uuid.UUID, name: str, contact: str | None, grade: str | None, notes: str | None) -> Student:
    student = Student(teacher_id=teacher_id, name=name, contact=contact, grade=grade, notes=notes)
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return student


async def list_students(db: AsyncSession, teacher_id: uuid.UUID) -> list[Student]:
    result = await db.execute(select(Student).where(Student.teacher_id == teacher_id).order_by(Student.name))
    return list(result.scalars().all())


async def get_student(db: AsyncSession, student_id: uuid.UUID, teacher_id: uuid.UUID) -> Student | None:
    result = await db.execute(select(Student).where(Student.id == student_id, Student.teacher_id == teacher_id))
    return result.scalar_one_or_none()
