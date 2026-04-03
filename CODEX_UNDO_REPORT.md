# CODEX Undo/Paste report

Дата: 2026-04-03
Автор: GitHub Copilot (Raptor mini)

## 1. Где находится обработка Ctrl+Z и Ctrl+V

1. `src/app/LessonPage.tsx`
   - useEffect с `handleKeyDown`.
   - Ctrl+Z: `handleUndo()` (вызов `boardState.undo(currentPageId)` + `bump()` при успехе).
   - Ctrl+Y / Ctrl+Shift+Z: `handleRedo()`.
   - в этом модуле Ctrl+V не обрабатывается.

2. `src/board/Board.tsx`
   - useEffect с `handleKey`.
   - Ctrl+C: копирование в `clipboardRef.current = collectSelectedObjects(ids)`.
   - Ctrl+V: если `clipboardRef.current.length > 0`, выполняется `pasteClipboardItems(clipboardRef.current)`.
   - нет вызова `boardState.undo()` в `Board.tsx` (это сделано в LessonPage).

## 2. Проверки, указанные в задаче

- `handleKeyDown ловит keydown?`
   - Да, оба модуля подписываются на `window.addEventListener('keydown', ...)` в `useEffect` и отписываются при unmount.
   - `LessonPage` — основной "undo" / "redo".
   - `Board` — copy/paste/duplicate/delete.

- `boardState.undo() вызывается?`
   - Да, в `LessonPage` `handleUndo`:
     - `if (boardState.undo(currentPageId)) bump()`.
   - `Board` не вызывает `undo()` (это нормальная архитектура).

- `bump() после undo?`
   - Да, в `LessonPage` напрямую.
   - Нет в `Board` (нет undo там), но для `pasteClipboardItems` есть `bump()`.

- `clipboardRef заполняется при Ctrl+C?`
   - Да, в `Board.handleKey` при `e.key === 'c'` и есть выбранные объекты. Обновляет `clipboardRef.current`.
   - Если нет выбранных объектов — не заполняется.

- `pasteClipboardItems создаёт объекты?`
   - Да:
     - создает `newId = crypto.randomUUID()`;
     - берет клонированный объект `data: Record<string, unknown> = { ...item.data, id: newId }`;
     - смещает `x,y` на +20;
     - смещает `points` на +20;
     - вызывает `boardState.addStroke/addText/etc`.

## 3. Места, где Ctrl+Z и Ctrl+V могут не работать (BUG RISK)

### 3.1. Ctrl+Z

- Если фокус на `input` или `textarea`, `LessonPage.handleKeyDown` сразу `return`.
  - Поведение: ожидаемо, т.к. локальный ввод должен работать, но в режиме рисования глобальный undo не сработает.
- Если `LessonPage` не смонтирована (например, в другом роуте) — `Ctrl+Z` не работают.
- Если `boardState.undo` возвращает `false` (нет истории) — неперехваченная ситуация, но это нормальная логика (ничего не происходит).
- Если клавиша `z` с `CapsLock` включена, `e.key === 'z'` остается с маленькой, это работает.
- Если нажать `Ctrl+Shift+Z`, это в коде обрабатывается как redo, а не undo (это ожидаемо, но стоит указать).

### 3.2. Ctrl+V

- В `Board.handleKey` проверка `clipboardRef.current.length > 0`; если буфер пуст, вставка не работает.
- Если пользователь копировал системно (Ctrl+C не через UI), `clipboardRef` не содержит данные, вставка не работает (преднамеренно).
- Если фокус на `input`/`textarea`, `Board.handleKey` отвалится на раннем `return` (это логично, но может быть воспринято как "не работает").
- Если объект в `clipboardRef` не содержит `x`, `y` или `points`, попытка смещения +20 работает частично (не влияет) — но метод добавит объект.
- Если объект типа `image` или `gif` не содержит нужные поля, `addImage/addGif` могут получить неконсистентную структуру (см. BoardState проверки). Это может привести к краху, если данные некорректные.

### 3.3. Взаимодействие контроллеров

- Два разных обработчика (LessonPage и Board) на window могут иметь race-conditions. На `Ctrl+V`:
  - `LessonPage` не блокирует `e.preventDefault` для `Ctrl+V`, так что может быть работа по умолчанию (в браузере) + вставка в Board.
  - В `Board` `e.preventDefault()` выполняется после `Ctrl+V`, но если не `return` раньше (например если `clipboardRef` пуст), браузер вставит page selection, возможно конфликт.
- На `Ctrl+Z` `Board` не обрабатывает; только LessonPage. это значит, если событие отловлено в другом месте (например, текстовая инпут), оно не доходит.

## 4. Предложения по починке и улучшению

1. Перенести все глобальные шорткаты (`undo/redo/copy/paste/delete`) в один уровень (в `LessonPage` или отдельный `Hotkeys` модуль), чтобы избежать дублирования и конфликтов.
2. В `Board` при `Ctrl+V`: писать `e.preventDefault()` до проверки `clipboardRef`, чтобы предотвратить браузерную вставку вне доски.
3. В `LessonPage` при `Ctrl+Z, Ctrl+Y` выполнить `e.preventDefault()` до любых условий (сейчас `e.preventDefault()` только при успешном сочетании; лучше всегда при `ctrl`+`z/y`) и не выходить из-за focus input/textarea, если требуются глобальные undo.
4. Убедиться, что `boardState.undo` по всем изменениям обновляет `redo/undo` стеки; добавить тест, который имитирует Ctrl+V + Ctrl+Z.
5. Для `pasteClipboardItems`:
   - добавить строгую проверку `item.data` на минимальный набор полей для каждого типа.
   - вызывать `boardState.add...` с `skipUndo` в `false` (как сейчас), но для вложенных операций (например группа) использовать единый action.
   - выбрать стратегию выделения вставленных объектов (в текущей реализации просто нет выделения).
6. В `collectSelectedObjects` добавить защиту от `null` в случаях, когда `ids` включает несуществующие объекты.
7. Добавить лог для кейсов `clipboardRef.current.length === 0` при Ctrl+V (поможет отладке).

## 5. Резюме

- Ctrl+Z находится в `src/app/LessonPage.tsx`, `boardState.undo` вызван, `bump()` после undo.
- Ctrl+V находится в `src/board/Board.tsx` (через internal clipboard `clipboardRef`), `pasteClipboardItems` создаёт copies с новым `id` и с H_OFFSET.
- Единственная потенциальная проблема: уверенность, что `Ctrl+Z` не перехватывается/прерывается другим фокусом и что оба обработчика не конфликтуют.
- С точки зрения задачи: все проверки выполнены и описаны.
