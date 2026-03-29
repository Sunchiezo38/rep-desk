from fastapi import APIRouter, HTTPException

from app.conspectus.service import generate_conspectus

router = APIRouter()

# In-memory store for conspectuses (lesson_id -> markdown)
_conspectuses: dict[str, str] = {}


@router.post("/lessons/{lesson_id}/conspectus")
async def create_conspectus(lesson_id: str):
    """Generate a conspectus from the lesson transcript."""
    from app.transcript.router import _transcripts

    data = _transcripts.get(lesson_id)
    if data is None:
        raise HTTPException(
            status_code=404,
            detail="Transcript not found. Run transcription first.",
        )

    markdown = await generate_conspectus(data["full_text"])
    _conspectuses[lesson_id] = markdown
    return {"status": "ok", "lesson_id": lesson_id, "conspectus": markdown}


@router.get("/lessons/{lesson_id}/conspectus")
async def get_conspectus(lesson_id: str):
    """Return the saved conspectus markdown for a lesson."""
    md = _conspectuses.get(lesson_id)
    if md is None:
        raise HTTPException(status_code=404, detail="Conspectus not found")
    return {"lesson_id": lesson_id, "conspectus": md}
