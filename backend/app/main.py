from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.router import router as auth_router
from app.lessons.router import router as lessons_router
from app.students.router import router as students_router
from app.board.ws_router import router as ws_router
from app.transcript.router import router as transcript_router
from app.conspectus.router import router as conspectus_router
from app.manim_renderer.router import router as manim_router

app = FastAPI(title="Rep Desk API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(lessons_router, prefix="/api/lessons", tags=["lessons"])
app.include_router(students_router, prefix="/api/students", tags=["students"])
app.include_router(ws_router, tags=["websocket"])
app.include_router(transcript_router, prefix="/api", tags=["transcript"])
app.include_router(conspectus_router, prefix="/api", tags=["conspectus"])
app.include_router(manim_router, prefix="/api", tags=["manim"])

# Serve rendered Manim files
from pathlib import Path
from fastapi.staticfiles import StaticFiles
uploads_dir = Path(__file__).resolve().parent.parent / "uploads"
uploads_dir.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")


@app.on_event("startup")
async def startup():
    from app.config import settings
    from app.infrastructure.init_db import init_db
    try:
        init_db(settings.DATABASE_URL)
    except Exception as e:
        print(f"DB init skipped (DB not available): {e}")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
