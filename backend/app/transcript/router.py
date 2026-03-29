import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.transcript.stt_service import transcribe_audio_mock

router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads" / "audio"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# In-memory store for transcripts (lesson_id -> text)
_transcripts: dict[str, str] = {}


@router.post("/lessons/{lesson_id}/audio")
async def upload_audio(lesson_id: str, file: UploadFile = File(...)):
    """Upload an audio file for a lesson."""
    ext = Path(file.filename or "audio.wav").suffix or ".wav"
    filename = f"{lesson_id}_{uuid.uuid4().hex[:8]}{ext}"
    dest = UPLOAD_DIR / filename

    content = await file.read()
    dest.write_bytes(content)

    return {"status": "ok", "filename": filename, "size": len(content)}


@router.post("/lessons/{lesson_id}/transcribe")
async def transcribe_lesson(lesson_id: str):
    """Run STT on the lesson audio and save the transcript."""
    # For now, use mock transcription
    transcript = transcribe_audio_mock("")
    _transcripts[lesson_id] = transcript
    return {"status": "ok", "lesson_id": lesson_id, "transcript": transcript}


@router.get("/lessons/{lesson_id}/transcript")
async def get_transcript(lesson_id: str):
    """Return the saved transcript for a lesson."""
    text = _transcripts.get(lesson_id)
    if text is None:
        raise HTTPException(status_code=404, detail="Transcript not found")
    return {"lesson_id": lesson_id, "transcript": text}
