# Архитектура Rep Desk

## Entry point

- `src/main.tsx` монтирует приложение.
- `src/app/App.tsx` определяет основной роутинг по view: landing, dashboard, lesson, conspectus, replay, profile.

## Core teacher-board

- `src/board/BoardState.ts` — центральное состояние доски, CRUD по объектам, undo/redo, serialize/deserialize.
- `src/board/Board.tsx` — interaction layer и рендер доски.
- `src/app/LessonPage.tsx` — shell урока: toolbar, pages, export, shortcuts, lesson lifecycle.

## Hooks

- `src/board/hooks/usePointerHandlers.ts` — stage pointer down/move/up для select, pen, eraser и shapes.
- `src/board/hooks/useSelectionManager.ts` — selection state, selection box, group drag, selected bbox.
- `src/board/hooks/useEraserManager.ts` — hover state eraser и multi-sample erase logic.

## Types

- `src/board/types.ts` — набор board object types и структура `Page`.
- В ядре доски используются 19 классов объектов: stroke, text, latex, shape, graph, annotation, image, voice note, sticker, frame, gif, notebook, ruler, sticky note, connector, flowchart block, table и page-level metadata.

## Services

- `src/services/ConspectusService.ts` — конспект по данным доски и/или backend.
- `src/services/ManimService.ts` — интеграция с рендером анимаций.
- `src/services/MultiPageHtmlExport.ts` — экспорт страниц в HTML.

## Tests

- `vitest` покрывает unit/invariant logic в `src/__tests__` и `src/board/__tests__`.
- `Playwright` в `e2e/` покрывает browser flows.

## Golden path

1. `LandingPage` → клик `Попробовать`.
2. `LessonPage` → доска и toolbar.
3. Рисование / текст / формулы / undo / redo.
4. Экспорт и завершение урока.
5. Конспект и возврат в dashboard.
