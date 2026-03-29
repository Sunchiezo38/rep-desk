from sqlalchemy import create_engine

from app.infrastructure.database import Base
# Import all models so Base.metadata knows about them
from app.auth.models import User  # noqa: F401
from app.students.models import Student  # noqa: F401
from app.lessons.models import Lesson, Board, BoardPage  # noqa: F401
from app.board.models import BoardEvent, BoardSnapshot  # noqa: F401


def init_db(database_url: str):
    sync_url = database_url.replace('+asyncpg', '')
    engine = create_engine(sync_url)
    Base.metadata.create_all(engine)
    engine.dispose()
