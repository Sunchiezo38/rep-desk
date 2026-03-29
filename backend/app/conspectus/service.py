import os


def generate_conspectus_mock(transcript: str) -> str:
    """Mock conspectus generation returning a sample math lesson markdown."""
    return """# Конспект урока: Квадратные уравнения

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


async def generate_conspectus_openai(transcript: str) -> str:
    """
    Placeholder for real OpenAI-based conspectus generation.
    Requires OPENAI_API_KEY environment variable.
    """
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not set")

    # TODO: implement real OpenAI API call
    # import openai
    # openai.api_key = api_key
    # response = await openai.ChatCompletion.acreate(
    #     model="gpt-4",
    #     messages=[
    #         {"role": "system", "content": "Ты — помощник учителя математики. ..."},
    #         {"role": "user", "content": f"Создай конспект урока по транскрипту:\n\n{transcript}"},
    #     ],
    # )
    # return response.choices[0].message.content

    raise NotImplementedError("OpenAI integration not yet implemented")
