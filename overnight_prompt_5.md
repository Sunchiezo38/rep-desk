cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && git push.

БЛОК 1: Timer widget на доске. Таймер как draggable HTML overlay. Большие цифры 05:00. Кнопки Play/Pause/Reset. Presets 1,2,3,5,10,15 мин. Последние 30 сек красный + пульсация. 0:00 звуковой beep. TimerWidgetObject в BoardState.
git commit -am "Timer widget on board"

БЛОК 2: Zoom fit-to-content. Кнопка Fit в zoom controls. Найти bounding box ВСЕХ объектов. Вычислить scale чтобы bbox + padding 40px вместился в viewport. Scroll к центру. Если пусто -- zoom 100% центр доски.
git commit -am "Zoom: fit to content"

БЛОК 3: Clipboard enhanced. Ctrl+V: detect 6 types. Image clipboard -> ImageObject. LaTeX (frac/sqrt/$) -> LatexObject. URL (http) -> TextObject underline. Math expr (цифры+-*/=) -> LatexObject. HTML (Word/Docs) -> strip tags -> TextObject. Plain text -> TextObject. Toast после вставки.
git commit -am "Clipboard: 6 type detection"

БЛОК 4: Quick actions floating bar. Когда selectedIds не пусто -- div position absolute над bbox. Кнопки: Copy Dup Delete BringFront SendBack Lock. Исчезает при deselect. Dark theme.
git commit -am "Quick actions floating toolbar"

БЛОК 5: Welcome demo lesson. Первый визит: 3 страницы. Стр1: Добро пожаловать + 3 LaTeX формулы + rect рамка + star annotation. Стр2: Инструменты, hotkeys. Стр3: пустая с клеткой. createDemoLesson() при пустом localStorage.
git commit -am "Welcome: 3-page demo lesson"

БЛОК 6: Loading states. LoadingSpinner component. Dashboard: Загрузка уроков + spinner. Board: Загрузка доски. Conspectus: Генерация конспекта. Предотвращает flash of empty.
git commit -am "Loading spinners on all pages"

БЛОК 7: Empty states красивые. Dashboard 0 уроков: иконка + Нет уроков + CTA. Board пустая страница: полупрозрачный Начните рисовать. Notifications пусто. Search 0 результатов.
git commit -am "Empty states: beautiful placeholders"

БЛОК 8: Toast system polish. top-right. auto-hide 3s. success зеленый, error красный, info серый. Иконки. Плавная анимация. Max 3 одновременных. Dark theme.
git commit -am "Toast: polished animations"
