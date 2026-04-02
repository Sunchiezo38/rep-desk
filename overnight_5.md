cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки — ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: КАЛЬКУЛЯТОР НА ДОСКЕ (25 мин)
Встроенный калькулятор как widget.
Кнопка "🔢" → калькулятор появляется как floating div на доске (draggable).
UI: как обычный калькулятор — кнопки 0-9, +−×÷, =, C, ±, %, √, x², 1/x.
Display: результат крупно сверху.
npm install mathjs уже есть → использовать math.evaluate для вычислений.
Кнопка "📌 На доску" → вставить результат как Text на canvas.
History: последние 5 вычислений.
Dark theme.
git commit -am "Calculator widget: floating math calculator"

БЛОК 2: TIMER WIDGET НА ДОСКЕ (20 мин)
Таймер как объект на доске (не только в top bar).
Кнопка → на доске появляется таймер (HTML overlay, draggable):
- Большие цифры: 05:00
- Кнопки: ▶ Play, ⏸ Pause, ↻ Reset
- Настройка: 1, 2, 3, 5, 10, 15 мин
- Обратный отсчёт
- Последние 30 сек: красный + пульсация
- 0:00 → звуковой сигнал
- Виден и teacher и student (через WebSocket)

TimerWidgetObject: {id, x, y, duration, remaining, running}
git commit -am "Timer widget: countdown on board"

БЛОК 3: VOICE NOTES V2 — PLAYBACK UI (20 мин)
Проверь VoiceNote objects на доске. Если голосовая запись работает:
- Иконка 🔊 на доске (позиция x,y)
- Клик → воспроизвести (new Audio(dataUrl).play())
- Progress bar при воспроизведении (маленький, под иконкой)
- Duration label: "0:15"
- Draggable в select mode
- Delete работает

Если VoiceNote НЕ работает: починить или временно скрыть кнопку.
git commit -am "Voice notes: playback UI with progress"

БЛОК 4: BOARD ZOOM — FIT TO CONTENT (15 мин)
Кнопка "Fit" в zoom controls → zoom + scroll чтобы ВСЕ объекты на странице были видны в viewport.
1. Найти bounding box ВСЕХ объектов на текущей странице
2. Вычислить scale чтобы bbox вместился в viewport (с padding 40px)
3. Scroll к центру bbox
4. Если объектов нет → zoom 100%, scroll к центру доски
git commit -am "Zoom: fit to content button"

БЛОК 5: PAGE REORDER — DRAG TO REORDER (20 мин)
В page panel: drag thumbnail для изменения порядка страниц.
HTML drag and drop API:
- onDragStart: set dragging page id
- onDragOver: e.preventDefault(), show drop indicator (синяя линия)
- onDrop: reorder pages in boardState
boardState.reorderPages(fromIndex, toIndex): splice + insert.
Visual: при drag → thumbnail полупрозрачный. Drop indicator: вертикальная синяя линия между thumbnails.
git commit -am "Pages: drag to reorder"

БЛОК 6: BOARD BACKGROUND COLOR (15 мин)
Кнопка "🎨 Фон" в page panel context menu → цвет фона страницы.
Presets: белый, кремовый (#FFF8E7), голубой (#E3F2FD), зелёный (#E8F5E9), серый (#ECEFF1), чёрный (#1a1a2e).
pageBackgroundColor?: string в Page type.
Board canvas: fill={page.pageBackgroundColor || 'white'} (или var(--canvas-bg) для dark).
git commit -am "Board: custom page background color"

БЛОК 7: CLIPBOARD ENHANCED (15 мин)
Ctrl+V на доске: улучши paste detection:
1. Image (PNG/JPG from clipboard) → ImageObject
2. LaTeX (содержит \frac, \sqrt, ^{, $...$) → LatexObject
3. URL (начинается с http) → TextObject с подчёркиванием (или кликабельная ссылка)
4. Math expression (только цифры, +−×÷=) → LatexObject
5. HTML (из Word/Docs) → strip tags → TextObject
6. Plain text → TextObject

Toast после вставки: "Вставлено: {тип}"
git commit -am "Clipboard: enhanced paste detection 6 types"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && git push origin main
