from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database import get_db
from app.dependencies import get_current_user
from app.auth.models import User
from app.students import service, schemas

router = APIRouter()


@router.post("", response_model=schemas.StudentResponse)
async def create_student(body: schemas.StudentCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    student = await service.create_student(db, user.id, body.name, body.contact, body.grade, body.notes)
    return schemas.StudentResponse(id=str(student.id), name=student.name, contact=student.contact, grade=student.grade, notes=student.notes)


@router.get("", response_model=list[schemas.StudentResponse])
async def list_students(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    students = await service.list_students(db, user.id)
    return [schemas.StudentResponse(id=str(s.id), name=s.name, contact=s.contact, grade=s.grade, notes=s.notes) for s in students]
