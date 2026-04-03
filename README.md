# Rep Desk — Онлайн-доска для репетиторов по математике

## Быстрый старт

```bash
npm install
npm run dev
# http://localhost:5175
```

## Деплой

```bash
npm run build
# Перетащи папку dist/ на https://app.netlify.com/drop
```

## Возможности

### Доска
Карандаш (сглаживание Douglas-Peucker) · Маркер (6 пастельных цветов, ширина 5-50px) · Ластик (размер 5-50px) · Текст (B/I/U, 3 шрифта, 3 размера, double-click edit) · LaTeX формулы (KaTeX, 20+ шаблонов, визуальные карточки, math keyboard, ⭐ избранное) · Линия · Стрелка · Круг · Прямоугольник (заливка 15%, стиль линии) · Тетрадный лист · Линейка (шкала) · Транспортир · Стикеры (editable, color picker) · Пометки учителя (11 типов) · Изображения (drag-drop, paste) · График функций (8 пресетов, preview canvas, оси, сетка) · Координатные оси · Числовая прямая · Таблица умножения 10x10 · Визуализация дробей (pie + bar)

### Действия
Undo/Redo (50 шагов) · Copy/Paste/Duplicate · Multi-select + bulk Delete · Smart Paste (auto LaTeX/text/image) · 7 типов фона (точки, клетка, линейка, миллиметровка, изометрия, крупная клетка, чистый) · Context menu · Поиск Ctrl+F · Версионирование (auto-snapshots каждые 5 мин)

### AI
Board Analyzer (15 тем) · Генератор задач (14 тем × 5 уровней) · Решатель уравнений · Геометрический калькулятор (10 фигур) · Конвертер единиц (6 категорий) · Справочник (30 тем, 100+ формул) · Автоконспект · Генератор ДЗ · Подсказки · Spaced Repetition (SM-2)

### Урок
Таймер + Pomodoro (25/5 мин) · Аудиозапись · Invite (WhatsApp/Telegram/QR) · Student view (WebSocket sync, emoji reactions) · Desmos embed · Wolfram Alpha check · Завершение → STT → конспект · Replay с timeline

### UI
3 темы (light/dark/hybrid) · 30+ горячих клавиш · Command Palette (Ctrl+K) · Shortcuts trainer · Print (Ctrl+P) · Lucide-react иконки

### Экспорт
PNG (smart bounding box) · Конспект (Markdown/HTML/Print) · Отчёт родителю (Copy/WhatsApp/Telegram) · JSON backup

## Tech Stack

React 18 · TypeScript · Vite 6 · Konva.js · KaTeX · Tailwind CSS 4 · Playwright · Vitest

## Тесты

```bash
npx vitest run        # 410 unit тестов
npx playwright test   # 103 e2e тестов
npx tsc --noEmit      # 0 ошибок
```

## Горячие клавиши

| Клавиша | Действие | Клавиша | Действие |
|---------|----------|---------|----------|
| V | Указатель | Ctrl+Z | Отменить |
| B | Карандаш | Ctrl+Y | Повторить |
| H | Маркер | Ctrl+S | Сохранить |
| E | Ластик | Ctrl+C/V/D | Копировать/Вставить/Дублировать |
| T | Текст | Ctrl+K | Палитра команд |
| F | Формула | Ctrl+F | Поиск на доске |
| L/A/C/R | Линия/Стрелка/Круг/Прямоугольник | Ctrl+0 | Сброс масштаба |
| G | График | Ctrl+Scroll | Зум к курсору |
| N | Новая страница | Space+Drag | Pan доски |
| ←/→ | Переключить страницу | ? | Горячие клавиши |

## Лицензия

MIT
