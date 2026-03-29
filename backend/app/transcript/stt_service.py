import os

import httpx


MOCK_TRANSCRIPT = {
    "full_text": (
        "Итак, давайте разберём квадратное уравнение. "
        "Общая форма записывается как ax² + bx + c = 0. "
        "Дискриминант вычисляется по формуле D = b² - 4ac. "
        "Если D больше нуля, уравнение имеет два различных корня. "
        "Корни находятся по формуле x = (-b ± √D) / 2a. "
        "Давайте решим пример: x² - 5x + 6 = 0. "
        "Здесь a = 1, b = -5, c = 6. "
        "D = 25 - 24 = 1. Корни: x₁ = 2, x₂ = 3."
    ),
    "segments": [
        {"start": 0.0, "end": 4.0, "text": "Итак, давайте разберём квадратное уравнение."},
        {"start": 4.0, "end": 9.0, "text": "Общая форма записывается как ax² + bx + c = 0."},
        {"start": 9.0, "end": 15.0, "text": "Дискриминант вычисляется по формуле D = b² - 4ac."},
        {"start": 15.0, "end": 21.0, "text": "Если D больше нуля, уравнение имеет два различных корня."},
        {"start": 21.0, "end": 27.0, "text": "Корни находятся по формуле x = (-b ± √D) / 2a."},
        {"start": 27.0, "end": 32.0, "text": "Давайте решим пример: x² - 5x + 6 = 0."},
        {"start": 32.0, "end": 36.0, "text": "Здесь a = 1, b = -5, c = 6."},
        {"start": 36.0, "end": 40.0, "text": "D = 25 - 24 = 1. Корни: x₁ = 2, x₂ = 3."},
    ],
    "word_count": 58,
}


async def transcribe_audio(file_path: str) -> dict:
    """
    Transcribe audio via Deepgram (nova-2, ru).
    Falls back to mock if DEEPGRAM_API_KEY is not set.
    """
    api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not api_key:
        return MOCK_TRANSCRIPT

    with open(file_path, "rb") as f:
        audio_data = f.read()

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            "https://api.deepgram.com/v1/listen",
            params={"model": "nova-2", "language": "ru", "punctuate": "true"},
            headers={
                "Authorization": f"Token {api_key}",
                "Content-Type": "audio/wav",
            },
            content=audio_data,
        )
        resp.raise_for_status()
        data = resp.json()

    channel = data["results"]["channels"][0]["alternatives"][0]
    words = channel.get("words", [])

    return {
        "full_text": channel["transcript"],
        "segments": [
            {"start": w["start"], "end": w["end"], "text": w["punctuated_word"]}
            for w in words
        ],
        "word_count": len(words),
    }
