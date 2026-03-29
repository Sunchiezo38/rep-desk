import os
from pathlib import Path


def transcribe_audio_mock(audio_path: str) -> str:
    """Mock transcription returning a sample Russian math transcript."""
    return (
        "Итак, давайте разберём квадратное уравнение. "
        "Общая форма записывается как ax² + bx + c = 0. "
        "Дискриминант вычисляется по формуле D = b² - 4ac. "
        "Если D больше нуля, уравнение имеет два различных корня. "
        "Корни находятся по формуле x = (-b ± √D) / 2a. "
        "Давайте решим пример: x² - 5x + 6 = 0. "
        "Здесь a = 1, b = -5, c = 6. "
        "D = 25 - 24 = 1. Корни: x₁ = 2, x₂ = 3."
    )


async def transcribe_audio_deepgram(audio_path: str) -> str:
    """
    Placeholder for real Deepgram STT integration.
    Requires DEEPGRAM_API_KEY environment variable.
    """
    api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not api_key:
        raise RuntimeError("DEEPGRAM_API_KEY is not set")

    # TODO: implement real Deepgram API call
    # from deepgram import Deepgram
    # dg = Deepgram(api_key)
    # with open(audio_path, "rb") as f:
    #     source = {"buffer": f.read(), "mimetype": "audio/wav"}
    #     response = await dg.transcription.prerecorded(source, {"language": "ru"})
    #     return response["results"]["channels"][0]["alternatives"][0]["transcript"]

    raise NotImplementedError("Deepgram integration not yet implemented")
