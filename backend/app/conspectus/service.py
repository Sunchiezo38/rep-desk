import os

import httpx


SYSTEM_PROMPT = (
    "Ты ассистент преподавателя математики. "
    "Составь конспект из расшифровки урока. "
    "Формат: Markdown. Формулы в LaTeX ($...$). "
    "3-7 ключевых тезисов. Не выдумывай — используй только информацию из расшифровки."
)

MOCK_CONSPECTUS = """# Конспект урока: Квадратные уравнения

## Общая форма
Квадратное уравнение записывается в виде:

$$ax^2 + bx + c = 0$$

где $a \\neq 0$.

## Дискриминант
Дискриминант вычисляется по формуле:

$$D = b^2 - 4ac$$

### Случаи:
- **D > 0** — два различных действительных корня
- **D = 0** — один корень (два совпадающих)
- **D < 0** — действительных корней нет

## Формула корней

$$x = \\frac{-b \\pm \\sqrt{D}}{2a}$$

## Пример
Решим уравнение $x^2 - 5x + 6 = 0$:

1. $a = 1,\\ b = -5,\\ c = 6$
2. $D = (-5)^2 - 4 \\cdot 1 \\cdot 6 = 25 - 24 = 1$
3. $x_1 = \\frac{5 - 1}{2} = 2$
4. $x_2 = \\frac{5 + 1}{2} = 3$

**Ответ:** $x_1 = 2,\\ x_2 = 3$
"""


async def generate_conspectus(
    transcript_text: str,
    topic: str = "",
    student_name: str = "",
    duration: int = 0,
) -> str:
    """
    Generate a lesson conspectus via OpenAI GPT-4o-mini.
    Falls back to mock if OPENAI_API_KEY is not set.
    """
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return MOCK_CONSPECTUS

    user_msg = f"Тема: {topic or 'не указана'}\n"
    if student_name:
        user_msg += f"Преподаватель: {student_name}\n"
    if duration:
        user_msg += f"Длительность: {duration} мин\n"
    user_msg += f"\nРасшифровка:\n{transcript_text}"

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": "gpt-4o-mini",
                "temperature": 0.3,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_msg},
                ],
            },
        )
        resp.raise_for_status()
        data = resp.json()

    return data["choices"][0]["message"]["content"]
