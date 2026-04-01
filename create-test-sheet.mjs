import XLSX from 'xlsx'

const wb = XLSX.utils.book_new()

// ═══════════════════════════════════════════
// Sheet 1: Инструменты
// ═══════════════════════════════════════════
const toolsData = [
  ['№', 'Инструмент', 'Hotkey', 'Ожидаемое поведение', 'Статус', 'Комментарий', 'Приоритет'],
  [1, 'Select (Указатель)', 'V', 'Клик на объект → синяя рамка. Drag → перемещение. Delete → удаление. Escape → снять выделение.', '', '', 'High'],
  [2, 'Hand (Рука)', 'Space (hold)', 'Зажать Space → курсор grab → drag перемещает доску. Отпустить → возврат к предыдущему инструменту.', '', '', 'High'],
  [3, 'Pen (Карандаш)', 'B', 'Рисование на доске. Smooth lines с сглаживанием. Цвет и толщина из палитры.', '', '', 'High'],
  [4, 'Highlighter (Маркер)', 'H', 'Рисование полупрозрачным маркером (35% opacity). Пастельные цвета. Толщина x4 от pen.', '', '', 'High'],
  [5, 'Eraser (Ластик)', 'E', 'Касание объекта → удаление. Работает для strokes, text, annotations, stickers. Slider размера 5-50px.', '', '', 'High'],
  [6, 'Text (Текст)', 'T', 'Клик на доске → textarea. Enter → сохранить текст. Escape → отменить. Shift+Enter → перенос строки.', '', '', 'High'],
  [7, 'LaTeX (Формула)', 'F', 'Клик на доске → модал LatexModal. Ввод LaTeX → preview. Insert → формула на доске. Шаблоны по категориям.', '', '', 'High'],
  [8, 'Line (Линия)', 'L', 'Drag → прямая линия. Shift → snap к 45°. Ctrl → snap к сетке 20px.', '', '', 'Medium'],
  [9, 'Arrow (Стрелка)', 'A', 'Drag → линия с наконечником. Shift → snap к 45°.', '', '', 'Medium'],
  [10, 'Circle (Круг)', 'C', 'Drag от центра → окружность. Радиус = distance. Toggle Fill → заливка 15%.', '', '', 'Medium'],
  [11, 'Rect (Прямоугольник)', 'R', 'Drag → прямоугольник. Shift → квадрат. Toggle Fill → заливка 15%.', '', '', 'Medium'],
  [12, 'Graph (График)', 'G', 'Клик на доске → модал GraphModal. Ввод f(x) или выбор пресета. Preview. Insert → график.', '', '', 'Medium'],
  [13, 'Image (Изображение)', 'I', 'Диалог выбора файла. Макс 2MB. Масштабирование до 400px. Drag & drop также работает.', '', '', 'Medium'],
  [14, 'Annotate (Пометка)', '—', 'Клик на доске → штамп выбранного типа (✓/✗/?/!/⭐). Выбор типа в toolbar.', '', '', 'Medium'],
  [15, 'Notebook (Тетрадка)', '📄 кнопка', 'Модал выбора формата (A4/A3) и фона (grid/lined/blank). Insert → тетрадный лист на доске.', '', '', 'Low'],
  [16, 'Ruler (Линейка)', '📏 кнопка', 'Добавляет линейку с делениями в центр viewport. Draggable в режиме Select.', '', '', 'Low'],
  [17, 'Protractor (Транспортир)', '📐 кнопка', 'Добавляет полукруг-транспортир с градусами. Draggable.', '', '', 'Low'],
  [18, 'Sticky Note (Стикер)', '📌 кнопка', 'Добавляет цветную заметку (случайный цвет из 5). Draggable. Текст "Заметка...".', '', '', 'Low'],
  [19, 'Color Palette', '—', 'Pen: 8 цветов (black, red, blue, green, orange, gray, white, purple). Highlighter: 6 пастельных.', '', '', 'High'],
  [20, 'Thickness (1/2/4px)', '—', 'Показывается при pen/highlighter/shapes. 3 варианта. Активный подсвечен синим.', '', '', 'Medium'],
  [21, 'Eraser Size Slider', '—', 'Range 5-50px. Вертикальный слайдер. Показывает число px.', '', '', 'Low'],
  [22, 'Line Dash (3 типа)', '—', 'Сплошная / пунктир [8,4] / точки [2,4]. Для shapes.', '', '', 'Low'],
  [23, 'Shape Fill Toggle', '—', 'Кнопка "■ Fill". Заливка фигур 15% opacity.', '', '', 'Low'],
  [24, 'B/I/U Text Styles', '—', 'Bold (Ctrl+B), Italic (Ctrl+I), Underline (Ctrl+U). Для инструмента Text.', '', '', 'Medium'],
  [25, 'Font Size S/M/L', '—', '14px / 20px / 28px. Для инструмента Text.', '', '', 'Low'],
  [26, 'Font Family', '—', 'Sans / Serif / Mono. Для инструмента Text.', '', '', 'Low'],
  [27, 'Undo', 'Ctrl+Z', 'Отменяет последнее действие на текущей странице. Disabled если пуст.', '', '', 'High'],
  [28, 'Redo', 'Ctrl+Y', 'Повторяет отменённое действие. Ctrl+Shift+Z также работает.', '', '', 'High'],
  [29, 'Export PNG', '📥 кнопка', 'Скачивает PNG текущей страницы. Smart bounding box — обрезает по содержимому + padding.', '', '', 'Medium'],
]
const wsTools = XLSX.utils.aoa_to_sheet(toolsData)
wsTools['!cols'] = [{ wch: 4 }, { wch: 22 }, { wch: 14 }, { wch: 70 }, { wch: 12 }, { wch: 30 }, { wch: 10 }]
XLSX.utils.book_append_sheet(wb, wsTools, 'Инструменты')

// ═══════════════════════════════════════════
// Sheet 2: Действия
// ═══════════════════════════════════════════
const actionsData = [
  ['№', 'Действие', 'Hotkey', 'Ожидаемое поведение', 'Статус', 'Комментарий', 'Приоритет'],
  [1, 'Undo', 'Ctrl+Z', 'Отменяет последнее действие (add/remove stroke/text/shape/etc).', '', '', 'High'],
  [2, 'Redo', 'Ctrl+Y / Ctrl+Shift+Z', 'Повторяет отменённое действие.', '', '', 'High'],
  [3, 'Save', 'Ctrl+S', 'Ручное сохранение в localStorage. Toast "Сохранено". Иконка 💾 ✓.', '', '', 'High'],
  [4, 'Auto-save', '—', 'Автосохранение через 2с после изменений. Backup предыдущей версии.', '', '', 'High'],
  [5, 'Copy selected', 'Ctrl+C', 'Копирует выбранные strokes/texts/latex/annotations в clipboard.', '', '', 'Medium'],
  [6, 'Paste', 'Ctrl+V', 'Вставляет из clipboard со смещением +20px.', '', '', 'Medium'],
  [7, 'Duplicate', 'Ctrl+D', 'Дублирует выбранные объекты со смещением +20px.', '', '', 'Medium'],
  [8, 'Delete selected', 'Delete/Backspace', 'Удаляет выбранный объект (single) или все выделенные (multi-select).', '', '', 'High'],
  [9, 'Deselect', 'Escape', 'Снимает выделение.', '', '', 'Medium'],
  [10, 'Multi-select', 'Drag box в Select mode', 'Drag на пустом месте → рамка выделения. Объекты внутри рамки выделяются.', '', '', 'Medium'],
  [11, 'Zoom in', 'Ctrl++ / Ctrl+Scroll up', 'Увеличение масштаба на 10%. Максимум 200%.', '', '', 'Medium'],
  [12, 'Zoom out', 'Ctrl+- / Ctrl+Scroll down', 'Уменьшение масштаба на 10%. Минимум 25%.', '', '', 'Medium'],
  [13, 'Zoom reset', 'Ctrl+0', 'Сброс масштаба на 100%.', '', '', 'Low'],
  [14, 'Zoom to cursor', 'Ctrl+Scroll', 'Зум центрируется на позиции курсора, а не на центре экрана.', '', '', 'Low'],
  [15, 'Zoom Fit', 'Fit кнопка', 'Масштабирует чтобы доска вписалась по ширине контейнера.', '', '', 'Low'],
  [16, 'Next page', 'ArrowRight', 'Переход на следующую страницу (если есть).', '', '', 'Medium'],
  [17, 'Prev page', 'ArrowLeft', 'Переход на предыдущую страницу (если есть).', '', '', 'Medium'],
  [18, 'New page', 'N', 'Создаёт новую страницу (макс 50) и переключается на неё.', '', '', 'Medium'],
  [19, 'Duplicate page', 'Context menu', 'Дублирует страницу со всеми объектами.', '', '', 'Low'],
  [20, 'Clear page', 'Context menu', 'Очищает все объекты на странице. Сбрасывает undo.', '', '', 'Low'],
  [21, 'Delete page', 'Context menu', 'Удаляет страницу (минимум 1 остаётся).', '', '', 'Low'],
  [22, 'Toggle grid', 'Context menu', 'Циклическое переключение: dots → grid → grid-lg → lined → millimeter → isometric → blank.', '', '', 'Low'],
  [23, 'Smart paste image', 'Ctrl+V (image)', 'Вставка изображения из буфера обмена.', '', '', 'Medium'],
  [24, 'Smart paste LaTeX', 'Ctrl+V (текст с \\frac)', 'Автоопределение LaTeX → вставка как формула.', '', '', 'Medium'],
  [25, 'Smart paste text', 'Ctrl+V (обычный текст)', 'Вставка как текстовый объект.', '', '', 'Medium'],
  [26, 'Drag-drop image', 'Drag файл на доску', 'Перетаскивание изображения → добавляется как ImageObject.', '', '', 'Low'],
  [27, 'Double-click text', 'Двойной клик на тексте', 'Открывает textarea для редактирования существующего текста.', '', '', 'Medium'],
  [28, 'Pan board', 'Space+Drag / Middle mouse', 'Прокрутка доски в режиме pan.', '', '', 'High'],
  [29, 'Right-click context menu', 'ПКМ', 'Контекстное меню с действиями (добавить текст, формулу, изображение, notebook).', '', '', 'Low'],
  [30, 'Snap to grid', 'Ctrl + draw', 'Привязка к сетке 20px при рисовании.', '', '', 'Low'],
  [31, 'Snap angle', 'Shift + draw', 'Привязка к 45° для линий/стрелок. Квадрат для rect.', '', '', 'Low'],
]
const wsActions = XLSX.utils.aoa_to_sheet(actionsData)
wsActions['!cols'] = [{ wch: 4 }, { wch: 22 }, { wch: 22 }, { wch: 70 }, { wch: 12 }, { wch: 30 }, { wch: 10 }]
XLSX.utils.book_append_sheet(wb, wsActions, 'Действия')

// ═══════════════════════════════════════════
// Sheet 3: Модалы
// ═══════════════════════════════════════════
const modalsData = [
  ['№', 'Модал', 'Триггер', 'Ожидаемое поведение', 'Статус', 'Комментарий'],
  [1, 'LatexModal', 'Клик на доске при tool=LaTeX (F)', 'Textarea для ввода LaTeX. Live KaTeX preview. Шаблоны по категориям (алгебра, геометрия, анализ). Поиск. Insert → формула на доске.', '', ''],
  [2, 'GraphModal', 'Клик на доске при tool=Graph (G)', 'Ввод f(x) или выбор пресета (x², sin, cos, sqrt, 1/x, |x|). Цвет. Диапазон осей. Preview. Insert → график.', '', ''],
  [3, 'NotebookModal', 'Кнопка 📄 в toolbar', 'Выбор формата (A4 595x842, A3 842x1190). Выбор фона (grid/lined/blank). Insert → тетрадный лист.', '', ''],
  [4, 'ShortcutsModal', 'Hotkey ?', '25+ горячих клавиш с описанием. Закрытие: Escape или клик за пределами. Русские описания.', '', ''],
  [5, 'InviteLinkModal', 'Кнопка 🔗 в top bar', 'URL ссылки для ученика. Копирование в буфер. Кнопки WhatsApp и Telegram.', '', ''],
  [6, 'OnboardingModal', 'Первый запуск (автоматически)', '4 шага: Welcome → Features → Name input → Complete. Кнопки «Далее» / «Пропустить». Сохраняет имя в профиль.', '', ''],
  [7, 'ManimLibraryModal', 'Кнопка 🎬 в top bar', 'Список сцен (quadratic, pythagorean, ...). Custom LaTeX ввод. Требует backend — без него показывает ошибку.', '', ''],
  [8, 'ProcessingDialog', 'Автоматически при завершении урока', 'Спиннер + сообщение "Останавливаем запись..." / "Обработка..." / "Генерация конспекта...".', '', ''],
  [9, 'Context Menu', 'ПКМ на доске', 'Меню: Добавить текст, формулу, изображение, notebook. Закрытие: клик / Escape.', '', ''],
]
const wsModals = XLSX.utils.aoa_to_sheet(modalsData)
wsModals['!cols'] = [{ wch: 4 }, { wch: 20 }, { wch: 32 }, { wch: 80 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsModals, 'Модалы')

// ═══════════════════════════════════════════
// Sheet 4: Страницы
// ═══════════════════════════════════════════
const pagesData = [
  ['№', 'Страница', 'URL', 'Ожидаемое поведение', 'Статус', 'Комментарий'],
  [1, 'Landing', '/ (без параметров)', 'Hero секция, описание фичей, проблема/решение, кнопка «Начать урок». Адаптивная. Тёмная тема.', '', ''],
  [2, 'Dashboard', 'view=dashboard', 'Карточки уроков: draft/active/completed. Создание нового. Удаление. Открытие урока. Просмотр конспекта. Replay.', '', ''],
  [3, 'Lesson (Board)', '?lesson={uuid}', 'Toolbar слева. TopBar сверху. PagePanel снизу. Board по центру. Minimap. Notes sidebar. Zoom controls.', '', ''],
  [4, 'Conspectus', 'view=conspectus', 'Markdown конспект с KaTeX формулами. Снапшоты доски. Экспорт: печать, MD, HTML.', '', ''],
  [5, 'Replay', 'view=replay', 'Воспроизведение записи: timeline, play/pause, скорость (0.5x-4x), seek. Восстановление штрихов.', '', ''],
  [6, 'Profile', 'view=profile', 'Имя, специализация, контакт, цвет бренда, загрузка лого. Сохранение в localStorage.', '', ''],
  [7, 'Student Join', '?role=student&lesson={id}', 'Ввод имени → мини-тулбар (pen/text/eraser). WebSocket sync. Курсор учителя виден.', '', ''],
  [8, 'Onboarding', 'Первый запуск', '4-шаговый wizard. После завершения создаётся demo урок.', '', ''],
  [9, 'Mobile Fallback', 'width < 768px + lesson', 'Сообщение "Откройте на компьютере". Копирование ссылки.', '', ''],
]
const wsPages = XLSX.utils.aoa_to_sheet(pagesData)
wsPages['!cols'] = [{ wch: 4 }, { wch: 18 }, { wch: 28 }, { wch: 80 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsPages, 'Страницы')

// ═══════════════════════════════════════════
// Sheet 5: Навигация
// ═══════════════════════════════════════════
const navData = [
  ['№', 'Фича', 'Как использовать', 'Ожидаемое поведение', 'Статус', 'Комментарий'],
  [1, 'Landing → Lesson', 'Кнопка "Начать урок" на лендинге', 'Создаётся новый урок с UUID. URL меняется на /?lesson={id}. Открывается доска.', '', ''],
  [2, 'Dashboard → Lesson', 'Клик "Открыть" на карточке урока', 'Переход к доске с загрузкой сохранённых данных из localStorage.', '', ''],
  [3, 'Lesson → Dashboard', 'Кнопка ← в top bar', 'Аудиозапись останавливается. URL сбрасывается на /. Показывается dashboard.', '', ''],
  [4, 'Lesson → Conspectus', 'Кнопка "Завершить урок" (красная)', 'Confirm dialog. Остановка записи. STT. Генерация конспекта. Переход к конспекту.', '', ''],
  [5, 'Dashboard → Conspectus', 'Кнопка "Конспект" на завершённом уроке', 'Просмотр ранее сгенерированного конспекта.', '', ''],
  [6, 'Dashboard → Replay', 'Кнопка "Replay" на завершённом уроке', 'Воспроизведение записи урока.', '', ''],
  [7, 'Dashboard → Profile', 'Кнопка профиля', 'Редактирование профиля учителя.', '', ''],
  [8, 'Page switching', 'ArrowLeft/Right или клик в PagePanel', 'Сохраняет scroll position. Переключает страницу. Broadcast по WS.', '', ''],
  [9, 'Zoom navigation', 'Ctrl+Scroll / кнопки +/-', 'Масштаб 25%-200%. Центрирование на курсоре.', '', ''],
  [10, 'Minimap navigation', 'Клик на миникарте', 'Прокрутка доски к выбранной позиции.', '', ''],
  [11, 'Presentation mode', 'Кнопка ▶️ в top bar', 'Fullscreen. ArrowRight/Space → next page. ArrowLeft → prev. Escape → exit.', '', ''],
  [12, 'Student invite flow', 'Кнопка 🔗 → скопировать ссылку', 'Ученик открывает → вводит имя → видит доску учителя в реальном времени.', '', ''],
  [13, 'beforeunload warning', 'Попытка закрыть вкладку', 'Если есть контент на доске — confirm dialog "Вы уверены?".', '', ''],
  [14, 'Backup recovery', 'При повреждении localStorage', 'Автоматическое восстановление из board_backup_{id}. Toast "Восстановлено из резервной копии".', '', ''],
]
const wsNav = XLSX.utils.aoa_to_sheet(navData)
wsNav['!cols'] = [{ wch: 4 }, { wch: 22 }, { wch: 36 }, { wch: 70 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsNav, 'Навигация')

// ═══════════════════════════════════════════
// Sheet 6: Темы/UI
// ═══════════════════════════════════════════
const themeData = [
  ['№', 'Элемент', 'Проверка', 'Статус Light', 'Статус Dark', 'Комментарий'],
  [1, 'Landing Page', 'Все текст/фон видны, контраст достаточный', '', '', ''],
  [2, 'Dashboard карточки', 'Цвета, бейджи, hover эффекты', '', '', ''],
  [3, 'Top Bar', 'Фон, текст, иконки, разделители', '', '', ''],
  [4, 'Toolbar', 'Фон, активный инструмент, цвета палитры', '', '', ''],
  [5, 'Board background', 'Dots: серые на белом (light) / синеватые на тёмном (dark)', '', '', ''],
  [6, 'Grid types (7)', 'Каждый из 7 типов сетки виден на обеих темах', '', '', ''],
  [7, 'Text objects', 'Чёрный текст на белом (light). На тёмной теме?', '', '', ''],
  [8, 'LaTeX formulas', 'KaTeX видим на обеих темах', '', '', ''],
  [9, 'Notebook objects', 'Белый лист / тёмный лист. Линии/сетка видны.', '', '', ''],
  [10, 'Sticky notes', 'Цветные стикеры видны на обеих темах', '', '', ''],
  [11, 'Ruler/Protractor', 'Полупрозрачный голубой, деления видны', '', '', ''],
  [12, 'Selection (blue border)', 'Синяя рамка видна на обеих темах', '', '', ''],
  [13, 'Eraser cursor', 'Круг ластика виден', '', '', ''],
  [14, 'PagePanel', 'Thumbnails, hover, active, content indicators', '', '', ''],
  [15, 'Zoom controls', 'bg-white hardcoded → может не работать на dark', '', '', ''],
  [16, 'Modals (Latex, Graph, etc)', 'Фон, текст, кнопки, input поля', '', '', ''],
  [17, 'Toast notifications', 'success=green, error=red, info=gray. Видимость.', '', '', ''],
  [18, 'WS status banners', 'Reconnecting (amber), Offline (gray)', '', '', ''],
  [19, 'Processing dialog', 'Спиннер и текст видны на обеих темах', '', '', ''],
  [20, 'Conspectus page', 'Markdown, формулы, снапшоты', '', '', ''],
  [21, 'Profile page', 'Inputs, labels, кнопки', '', '', ''],
  [22, 'Replay page', 'Timeline, controls, доска', '', '', ''],
  [23, 'Print styles', 'Ctrl+P → чистая печать без UI элементов', '', '', ''],
]
const wsTheme = XLSX.utils.aoa_to_sheet(themeData)
wsTheme['!cols'] = [{ wch: 4 }, { wch: 24 }, { wch: 50 }, { wch: 14 }, { wch: 14 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsTheme, 'Темы и UI')

// ═══════════════════════════════════════════
// Sheet 7: Lesson Flow
// ═══════════════════════════════════════════
const flowData = [
  ['№', 'Шаг', 'Действие', 'Ожидаемое поведение', 'Статус', 'Комментарий'],
  [1, 'Первый запуск', 'Открыть приложение', 'OnboardingModal: 4 шага (Welcome → Features → Name → Complete). Затем создаётся demo урок.', '', ''],
  [2, 'Landing', 'Кнопка "Начать урок"', 'Создаётся урок. URL: /?lesson={id}. Переход к доске.', '', ''],
  [3, 'Рисование', 'Выбрать Pen (B), рисовать', 'Smooth strokes. Авто-simplification. Видны сразу.', '', ''],
  [4, 'Текст', 'Выбрать Text (T), кликнуть', 'Textarea с рамкой. Enter → сохранить. Виден на доске.', '', ''],
  [5, 'Формула', 'Выбрать LaTeX (F), кликнуть', 'LatexModal → ввести \\frac{1}{2} → Insert → формула на доске.', '', ''],
  [6, 'Фигура', 'Выбрать Rect (R), drag', 'Прямоугольник. Shift → квадрат. Select → drag перемещение.', '', ''],
  [7, 'Undo/Redo', 'Ctrl+Z, Ctrl+Y', 'Отмена последнего действия. Повтор.', '', ''],
  [8, 'Save', 'Ctrl+S', 'Toast "Сохранено". 💾 ✓.', '', ''],
  [9, 'New page', 'Нажать N или + в PagePanel', 'Новая пустая страница. Переключение на неё.', '', ''],
  [10, 'Навигация страниц', 'ArrowLeft / ArrowRight', 'Переключение между страницами. Scroll position сохраняется.', '', ''],
  [11, 'Zoom', 'Ctrl+Scroll', 'Масштаб меняется. Центрирование на курсоре.', '', ''],
  [12, 'Pan', 'Space + Drag', 'Доска прокручивается.', '', ''],
  [13, 'Запись голоса', 'Кнопка 🎤 Записать', 'Микрофон активируется. REC индикатор. Timer работает.', '', ''],
  [14, 'Invite ученика', 'Кнопка 🔗', 'Модал со ссылкой. Копирование. WhatsApp/Telegram.', '', ''],
  [15, 'Student join', 'Ученик открывает ссылку', 'Ввод имени → мини-тулбар. Видит доску учителя через WS.', '', ''],
  [16, 'Export PNG', 'Кнопка 📥', 'Скачивается PNG с контентом доски. Smart crop.', '', ''],
  [17, 'Presentation', 'Кнопка ▶️', 'Fullscreen. Чёрный фон. Стрелки навигации.', '', ''],
  [18, 'Завершение урока', 'Красная кнопка "Завершить урок"', 'Confirm → Processing → Конспект. Урок переходит в completed.', '', ''],
  [19, 'Конспект', 'Автоматически после завершения', 'Markdown с формулами. Снапшоты. Кнопки: печать, MD, HTML.', '', ''],
  [20, 'Replay', 'Кнопка в Dashboard', 'Воспроизведение: timeline, play/pause, скорость.', '', ''],
  [21, 'Reload page', 'F5 с ?lesson={id}', 'Доска загружается из localStorage. Данные сохранены.', '', ''],
  [22, 'Dark theme', 'Кнопка 🌙 → ☀️', 'Переключение. Все элементы адаптируются. Board background меняется.', '', ''],
]
const wsFlow = XLSX.utils.aoa_to_sheet(flowData)
wsFlow['!cols'] = [{ wch: 4 }, { wch: 22 }, { wch: 32 }, { wch: 70 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsFlow, 'Lesson Flow')

// ═══════════════════════════════════════════
// Sheet 8: Backend
// ═══════════════════════════════════════════
const backendData = [
  ['№', 'Endpoint', 'Метод', 'Ожидаемый ответ', 'Статус', 'Комментарий'],
  [1, '/api/health', 'GET', '{"status": "ok"}', '', ''],
  [2, '/register', 'POST', '{"access_token", "refresh_token", "user": {...}}', '', ''],
  [3, '/login', 'POST', '{"access_token", "refresh_token", "user": {...}}', '', ''],
  [4, '/refresh', 'POST', '{"access_token", "refresh_token", "user": {...}}', '', ''],
  [5, '/ (lessons)', 'POST', '{"id", "title", "topic", "status", "invite_token", ...}', '', ''],
  [6, '/ (lessons)', 'GET', '[{"id", "title", "status", "created_at"}, ...]', '', ''],
  [7, '/{lesson_id}', 'GET', '{"id", "title", "topic", "status", "invite_token", ...}', '', ''],
  [8, '/{lesson_id}/start', 'POST', 'Lesson with status="active"', '', ''],
  [9, '/{lesson_id}/end', 'POST', 'Lesson with status="completed"', '', ''],
  [10, '/{lesson_id}', 'DELETE', '204 No Content (only draft)', '', ''],
  [11, '/ (students)', 'POST', '{"id", "name", "contact", "grade", "notes"}', '', ''],
  [12, '/ (students)', 'GET', '[{"id", "name", ...}, ...]', '', ''],
  [13, '/ws/lesson/{id}?role=teacher', 'WS', 'WebSocket: board_event, page_switch, page_add, cursor_move', '', ''],
  [14, '/ws/lesson/{id}?role=student', 'WS', 'WebSocket: real-time sync, participant joined/left', '', ''],
  [15, '/lessons/{id}/audio', 'POST', '{"status", "filename", "size"}', '', ''],
  [16, '/lessons/{id}/transcribe', 'POST', '{"status", "lesson_id", "transcript", "word_count"}', '', ''],
  [17, '/lessons/{id}/transcript', 'GET', 'Transcript text', '', ''],
  [18, '/lessons/{id}/conspectus', 'POST', 'Generated markdown conspectus', '', ''],
  [19, '/lessons/{id}/conspectus', 'GET', 'Saved conspectus', '', ''],
  [20, '/manim/scenes', 'GET', '[{"id", "title", "description", "icon"}, ...]', '', ''],
  [21, '/manim/render/{scene_id}', 'POST', '{"status", "url", "format", "quality", "file_size_kb"}', '', ''],
  [22, '/manim/render-custom', 'POST', '{"status", "url", "format"}', '', ''],
]
const wsBackend = XLSX.utils.aoa_to_sheet(backendData)
wsBackend['!cols'] = [{ wch: 4 }, { wch: 34 }, { wch: 8 }, { wch: 60 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsBackend, 'Backend')

// ═══════════════════════════════════════════
// Sheet 9: Баги
// ═══════════════════════════════════════════
const bugsData = [
  ['№', 'Описание бага', 'Серьёзность', 'Шаги воспроизведения', 'Скриншот', 'Статус', 'Комментарий'],
  [1, 'ConnectorObject не рендерится на доске', 'Medium', 'Нет UI для создания коннекторов. Есть в BoardState но не в Board.tsx.', '', 'Open', 'Код есть, рендер нет'],
  [2, 'VoiceNote нет методов add/remove', 'Medium', 'Interface есть в types.ts, поле в Page, но в BoardState нет CRUD.', '', 'Open', ''],
  [3, 'FrameObject нет методов add/remove', 'Medium', 'Interface есть, поле в Page, но нет CRUD.', '', 'Open', ''],
  [4, 'Eraser не удаляет shapes/images/latex/notebooks', 'Medium', '1. Нарисовать фигуру. 2. Выбрать Eraser (E). 3. Провести по фигуре → ничего не происходит.', '', 'Open', 'eraseAtPos только stroke/text/annotation/sticker'],
  [5, 'Annotate hotkey "A" конфликтует с Arrow', 'Low', 'Toolbar показывает (A) для Annotate, но A переключает на Arrow.', '', 'Open', ''],
  [6, 'Zoom controls hardcoded bg-white', 'Low', '1. Включить тёмную тему. 2. Посмотреть на zoom panel → белый фон не по теме.', '', 'Open', ''],
  [7, 'Smart paste текст: цвет #000 на тёмной теме', 'Low', '1. Включить dark theme. 2. Ctrl+V текст → чёрный текст невидим на тёмном фоне.', '', 'Open', ''],
  [8, 'Graph objects не draggable', 'Low', '1. Создать график (G). 2. Select (V). 3. Попытаться перетащить → не работает.', '', 'Open', 'Нет onDragEnd для графиков'],
  [9, 'Copy/Paste не копирует shapes', 'Low', '1. Нарисовать rect. 2. Select. 3. Ctrl+C → Ctrl+V → shape не вставляется.', '', 'Open', 'Clipboard только strokes/texts/latex/annotations'],
  ['', '', '', '', '', '', ''],
  ['', '← Тестер заполняет новые баги ниже ↓', '', '', '', '', ''],
]
const wsBugs = XLSX.utils.aoa_to_sheet(bugsData)
wsBugs['!cols'] = [{ wch: 4 }, { wch: 42 }, { wch: 14 }, { wch: 60 }, { wch: 14 }, { wch: 12 }, { wch: 30 }]
XLSX.utils.book_append_sheet(wb, wsBugs, 'Баги')

// ═══════════════════════════════════════════
// Write file
// ═══════════════════════════════════════════
XLSX.writeFile(wb, 'test_checklist.xlsx')
console.log('✅ test_checklist.xlsx created successfully!')
