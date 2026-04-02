# Деплой Rep Desk

## Вариант 1: Netlify (рекомендуется)

```bash
npm run build
# Открой https://app.netlify.com/drop
# Перетащи папку dist/ в окно браузера
# Через 10 секунд получишь URL
```

## Вариант 2: Локальный запуск

```bash
npm install
npm run dev
# Открой http://localhost:5173
```

## Вариант 3: GitHub Pages

```bash
npm run deploy
# Деплоит в gh-pages ветку
```

## Вариант 4: Backend (опционально)

Frontend работает полностью автономно. Backend нужен только для:
- WebSocket sync (совместная работа)
- STT (Deepgram — транскрипция)
- AI Conspectus (GPT-4o-mini)
- Manim (анимации)

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# API: http://localhost:8000
```

## Проверка после деплоя

1. Открой URL → Landing page
2. "Начать урок" → доска загружается
3. Карандаш (B) → рисование работает
4. Формула (F) → `x^2 + 1` → KaTeX preview
5. Ctrl+S → "Сохранено"
6. F5 → данные сохранились
7. Тёмная тема (🌙) → все элементы видны
8. Ctrl+K → Command Palette открывается

## Размер сборки

| Chunk | Size | Gzip |
|-------|------|------|
| vendor (React) | 130 KB | 42 KB |
| index (App) | 173 KB | 48 KB |
| katex | 264 KB | 77 KB |
| konva | 306 KB | 94 KB |
| CSS | 74 KB | 17 KB |
| **Total** | **~2.1 MB** | **~278 KB** |
