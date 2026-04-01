# Rep Desk — Онлайн-доска для репетиторов по математике

## Быстрый старт

```bash
npm install
npm run dev
# Открой http://localhost:5173
```

## Деплой

```bash
npm run build
# Перетащи папку dist/ на https://app.netlify.com/drop
# Или: npx gh-pages -d dist
```

## Что работает

### Доска
- Карандаш (сглаживание Douglas-Peucker) / Маркер (пастельные цвета) / Ластик (размер 5-50px)
- Текст (B/I/U стили, 3 шрифта, 3 размера) / Double-click редактирование
- LaTeX формулы (KaTeX, 50+ шаблонов по категориям, поиск)
- Фигуры: линия, стрелка, окружность, прямоугольник (заливка, стиль линии, Shift=snap)
- Тетрадный лист (A4/A3, клетка/линейка/чистый) / Линейка / Транспортир / Стикеры
- Пометки учителя: правильно, ошибка, подумай, важно, отлично
- Изображения (drag-drop, paste из буфера, макс 2MB)
- Графики функций (пресеты + custom f(x))
- Фоновое изображение (для проверки ДЗ)

### Действия
- Undo/Redo (все типы объектов, макс 50 шагов)
- Copy/Paste/Duplicate (Ctrl+C/V/D) со смещением
- Multi-select (рамкой) + bulk Delete
- Smart Paste: автоопределение LaTeX / текст / изображение из буфера
- 7 типов фона: точки, клетка, крупная клетка, линейка, миллиметровка, изометрическая, чистый
- Context menu (ПКМ)
- Z-order / Lock для объектов

### Навигация
- Бесконечная доска 3000x3000 с прокруткой
- Zoom 25%-200% (Ctrl+Scroll с центрированием на курсоре)
- Pan: Space+Drag / Hand tool / Middle mouse
- Страницы: до 50 штук, переключение, дублирование, удаление, смена сетки
- Minimap с click-to-navigate
- Режим презентации (fullscreen, ArrowKeys навигация)

### AI / Smart
- Board Analyzer: автоопределение 15 тем, сложности и уровня класса
- Smart Conspectus: автоконспект из содержимого доски (markdown + KaTeX)
- Генератор задач: 14 тем x 5 уровней сложности (70 комбинаций)
- Решатель уравнений: линейные, квадратные, системы (Крамер)
- Геометрический калькулятор: 10 фигур с формулами
- Конвертер единиц: 6 категорий (длина, площадь, объём, масса, скорость, углы)
- Справочник: 30 школьных тем, 100+ формул, советы, примеры
- Генератор ДЗ: автоматически по темам урока (HTML/Markdown)
- Hint System: пошаговые подсказки для 8 тем
- Spaced Repetition (SM-2): интервальное повторение формул

### Урок
- Таймер с паузой + countdown на задачу (мигание при <30с)
- Аудиозапись урока (MediaRecorder)
- Invite: ссылка для ученика (WhatsApp/Telegram кнопки)
- Student view: мини-тулбар + WebSocket sync
- Шаблоны уроков: 5 готовых (квадратные уравнения, Пифагор, тригонометрия, производная) + custom
- Завершение урока: STT → конспект (fallback: локальный из доски)
- Replay: воспроизведение записи с timeline, скоростью, seek

### UI
- Dark mode (полная поддержка CSS variables)
- 30+ горячих клавиш
- Command Palette (Ctrl+K, 41 команда, fuzzy search)
- Notification Center (10 типов, звук)
- Settings Page (тема, сетка, экспорт/импорт данных)
- Onboarding Tour (7-step spotlight)
- Printable Shortcut Cheat Sheet

### Экспорт
- PNG (smart bounding box)
- Конспект: Markdown / HTML
- Отчёт для родителя: HTML / WhatsApp / Telegram
- Archive: JSON (board + replay + notes)
- Homework: HTML (print-friendly)

### Аналитика
- Teacher Insights: 5 SVG графиков + рекомендации
- Dashboard Charts: weekly bars, activity heatmap, top topics
- Student Cards: прогресс по ученикам
- Achievements: 15 бейджей с confetti
- Calendar Widget: месячный вид

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Konva.js, KaTeX, Tailwind CSS 4, Lucide
- **Backend (опционально):** FastAPI, PostgreSQL, Redis, Manim, Deepgram STT, GPT-4o-mini
- **Tests:** Vitest — 185 тестов, 10 тест-файлов
- **CI:** GitHub Actions (tsc + build + vitest)

## Горячие клавиши

| Клавиша | Действие | Клавиша | Действие |
|---------|----------|---------|----------|
| V | Указатель | Ctrl+Z | Отменить |
| B | Карандаш | Ctrl+Y | Повторить |
| H | Маркер | Ctrl+S | Сохранить |
| E | Ластик | Ctrl+C/V/D | Копировать/Вставить/Дублировать |
| T | Текст | Ctrl+0 | Сброс масштаба |
| F | Формула | Ctrl+K | Палитра команд |
| L/A/C/R | Линия/Стрелка/Круг/Прямоугольник | Ctrl+Scroll | Зум к курсору |
| G | График | Space+Drag | Pan доски |
| N | Новая страница | Shift | Snap 45° / квадрат |
| ←/→ | Переключить страницу | Delete | Удалить выбранное |
| ? | Горячие клавиши | Escape | Снять выделение |

## Тесты

```bash
npx vitest run    # 185 тестов
npx tsc --noEmit  # 0 ошибок
npm run build     # production build
```

## Структура

```
src/
  app/           Страницы: Landing, Dashboard, Lesson, Conspectus, Replay, Profile, Settings...
  board/         Board canvas (Konva), BoardState, types
  board/ai/      BoardAnalyzer, EquationSolver, GeometryCalc, UnitConverter, MathReference, Hints
  board/ai/problems/  14 генераторов задач
  board/templates/    Шаблоны уроков и фигур
  board/exercises/    5 типов интерактивных упражнений
  board/replay/       ReplayRecorder, ReplayPlayer, VideoExporter
  board/voice/        VoiceChat (WebRTC), ScreenShare
  board/quiz/         Live Quiz (3 типа)
  shared/        Toolbar, PagePanel, модалы, Achievements, Notifications, Charts
  services/      STT, Conspectus, ParentReport, CloudExport, Archive

backend/
  app/auth/      JWT authentication
  app/board/     WebSocket manager
  app/lessons/   Lesson CRUD
  app/transcript/ Deepgram STT
  app/conspectus/ GPT-4o-mini
  app/manim_renderer/ 8 Manim сцен
```

## Лицензия

MIT
