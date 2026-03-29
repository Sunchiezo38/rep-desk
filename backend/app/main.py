from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.router import router as auth_router
from app.lessons.router import router as lessons_router
from app.students.router import router as students_router
from app.board.ws_router import router as ws_router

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


@app.get("/api/health")
async def health():
    return {"status": "ok"}
