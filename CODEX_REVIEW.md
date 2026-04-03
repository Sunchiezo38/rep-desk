## Критические (надо чинить)
| # | Файл | Строка | Проблема | Как починить |
| --- | --- | --- | --- | --- |
| 1 | `src/app/LessonPage.tsx` | 167 | Эффект автосохранения без массива зависимостей срабатывает на каждый рендер, каждый раз сбрасывает таймер и может бесконечно откладывать сохранение при активном UI churn. Это риск потери данных. | Добавить зависимости `[saveBoard]`, отдельный cleanup для `saveTimer.current` и запускать debounce только при фактических изменениях доски. |
| 2 | `src/app/ReplayPage.tsx` | 66 | Replay накладывает все события рисования на `pages[pages.length - 1]`, игнорируя `event.pageNumber`. Многостраничный replay и seek собирают неправильное состояние доски. | Восстанавливать/создавать нужную страницу по `event.pageNumber`, а при seek ресетить полный board state, а не одну пустую страницу. |
| 3 | `src/app/ConspectusPage.tsx` | 13 | `renderMarkdownSimple()` вставляет сырой markdown в HTML через regex и потом рендерит его через `dangerouslySetInnerHTML` (`:191`). Любой HTML из transcript/lesson title/board text попадёт в DOM как XSS. | Заменить на нормальный markdown parser + sanitization, либо экранировать весь пользовательский текст до KaTeX/markup-преобразований. |
| 4 | `src/services/ConspectusService.ts` | 34 | Локальный fallback для конспекта берёт первый попавшийся `board_*` из `localStorage`, а не доску текущего урока. При нескольких уроках конспект может собраться из чужих данных. | Передавать `lessonId` в fallback и читать строго `board_${lessonId}` / `board_backup_${lessonId}`. |

## Средние
| # | Файл | Строка | Проблема | Как починить |
| --- | --- | --- | --- | --- |
| 1 | `src/board/Board.tsx` | 883 | `createTextInput` замкнул старые `textBold`, `textItalic`, `textUnderline`, `replayRecorder`, потому что их нет в dependency list. Новый текст может вставляться не с тем форматированием/записью. | Добавить недостающие зависимости или перенести читаемые значения в refs / `useEffectEvent`. |
| 2 | `src/app/LessonPage.tsx` | 331 | Callback изменения WS-статуса использует stale `wsStatus`. Логика `prev !== 'connected'` сравнивает неактуальное значение и может спамить toast'ами на reconnect. | Хранить предыдущий статус в `useRef` и сравнивать через него, либо делать функциональный update. |
| 3 | `src/app/LessonPage.tsx` | 299 | Сетевые payload'ы приводятся через `payload as never` и сразу прокидываются в `BoardState`. Любой битый пакет с бэкенда ломает runtime, а TS здесь отключён. | Ввести typed message schema/guards по типу события и валидировать payload до вызова `addStroke/addText/...`. |
| 4 | `src/board/Board.tsx` | 1100 | Clipboard paste собирает `Record<string, unknown>` и затем кастует в конкретные сущности через `as never`. Это то же отключение типов для локального clipboard формата. | Сделать нормальный `ClipboardItem` union и отдельные parser'ы по `item.type`, с reject для невалидных данных. |
| 5 | `src/app/DashboardPage.tsx` | 210 | `ParentReportModal` не закрывается по `Escape`, хотя почти все остальные модалки проекта так умеют. Для keyboard-only UX это регрессия. | Добавить `useEffect` с `keydown`/`Escape` и cleanup. |
| 6 | `src/app/ReplayPage.tsx` | 214 | В replay в `PagePanel` передаётся `onAddPage={() => {}}`, поэтому пользователь видит рабочую кнопку `+`, которая ничего не делает. | Сделать `onAddPage` опциональным и скрывать кнопку в режиме replay/read-only. |
| 7 | `src/board/Board.tsx` | 1974 | Bounding box выбранных объектов пересчитывается полным проходом по массивам прямо в render; почти такой же расчёт повторяется ещё раз в `:2138` для `QuickActionsBar`. На больших страницах это лишняя тяжёлая работа на каждый pointer update. | Вынести расчёт bounds в `useMemo`/selector и переиспользовать один результат для рамки и quick actions. |
| 8 | `src/app/LessonPage.tsx` | 1058 | `createDefaultCommands({...})` создаёт полный список команд заново на каждый рендер LessonPage. Это лишняя аллокация и лишняя работа для `CommandPaletteV2`. | Обернуть в `useMemo` с зависимостями от реально используемых handlers/theme. |
| 9 | `src/app/StudentJoinPage.tsx` | 72 | `setBoardLoaded(true)` вызывается внутри инициализатора другого `useState`, то есть прямо в фазе рендера. Это нестабильный паттерн и легко ломается в StrictMode. | Инициализировать `boardLoaded` из того же исходного `saved` значения без `setState` в initializer, либо переносить чтение в `useEffect`. |

## Низкие
| # | Файл | Строка | Проблема | Как починить |
| --- | --- | --- | --- | --- |
| 1 | `src/app/LessonPage.tsx` | 891 | В live-файле осталась мёртвая ветка `false && <PagePanel ...>`. Это усложняет чтение и уже ломает линтер (`no-constant-binary-expression`). | Удалить блок целиком или вернуть под нормальный feature flag. |
| 2 | `src/shared/HistoryPanel.tsx` | 45 | В русскоязычном UI остались английские строки `No history yet` и `History (... actions)` (`:55`). | Либо перевести, либо централизовать строки через i18n слой. |
| 3 | `src/app/LessonPage.tsx` | 1006 | В живом интерфейсе урока остались английские подписи `Zoom out`, `Reset zoom`, `Zoom in`, `Fit`. | Перевести title/label в один язык интерфейса. |
| 4 | `src/app/ReplayPage.tsx` | 183 | Кнопка `Export JSON` выбивается из русского интерфейса replay. | Переименовать в `Экспорт JSON`/`Скачать JSON`. |
| 5 | `src/app/ConspectusPage.tsx` | 202 | `alt` у снимков доски остаётся английским: `Page N`. | Перевести на `Страница N`. |
| 6 | `src/shared/QuickActionsBar.tsx` | 11 | В props объявлены `onDeselect` и `onBump`, но компонент их не использует. Это шумит API и маскирует реальные зависимости. | Удалить неиспользуемые props или реально использовать их в UI action'ах. |
| 7 | `src/board/Board.tsx` | 1887 | Инлайн editor для label'ов коннектора использует английский placeholder `Label...`. | Перевести placeholder и, заодно, вынести editor в переиспользуемый controlled overlay. |

## Мёртвый код (можно удалить)
Проверял по import graph от `src/main.tsx`: файлы ниже не имеют входящих импортов внутри `src/` и сейчас недостижимы из рабочего приложения.

- `src/api/lessonsApi.ts`
- `src/i18n/translations.ts`

- Страницы/виджеты приложения:
  `src/app/CalendarWidget.tsx`,
  `src/app/DashboardCharts.tsx`,
  `src/app/EmbedPage.tsx`,
  `src/app/HomeworkSubmission.tsx`,
  `src/app/InsightsPage.tsx`,
  `src/app/LessonSearch.tsx`,
  `src/app/LoginPage.tsx`,
  `src/app/OnboardingTour.tsx`,
  `src/app/PracticeMode.tsx`,
  `src/app/PracticePage.tsx`,
  `src/app/PresentationMode.tsx`,
  `src/app/ProgressPage.tsx`,
  `src/app/RegisterPage.tsx`,
  `src/app/SearchPage.tsx`,
  `src/app/SettingsPage.tsx`,
  `src/app/StudentAnalytics.tsx`,
  `src/app/TeacherInsights.tsx`,
  `src/app/planner/LessonPlanner.tsx`

- Неиспользуемые board-модули:
  `src/board/ai/EquationSolverModal.tsx`,
  `src/board/ai/GeometryCalcModal.tsx`,
  `src/board/ai/HandwritingHint.ts`,
  `src/board/ai/HomeworkCheckerModal.tsx`,
  `src/board/ai/MathReferenceModal.tsx`,
  `src/board/ai/UnitConverterModal.tsx`,
  `src/board/ai/problems/ProblemGeneratorModal.tsx`,
  `src/board/animations/AnimationModal.tsx`,
  `src/board/exercises/FillBlankExercise.tsx`,
  `src/board/exercises/InteractiveExercises.tsx`,
  `src/board/recording/ScreenRecorder.ts`,
  `src/board/replay/HighlightDetector.ts`,
  `src/board/SmartWhitespace.ts`,
  `src/board/storage/BackupManager.ts`,
  `src/board/templates/BoardTemplates.tsx`,
  `src/board/templates/LessonTemplateModal.tsx`,
  `src/board/tools/AnimationTool.ts`,
  `src/board/tools/FlowchartTool.tsx`,
  `src/board/tools/geometry/GeometryEngine.ts`,
  `src/board/tools/MathAnimation.tsx`,
  `src/board/tools/QuickQuiz.tsx`,
  `src/board/tools/RulerOverlay.tsx`,
  `src/board/tools/StepReveal.ts`,
  `src/board/tools/StickerPanel.tsx`,
  `src/board/tools/TableTool.tsx`,
  `src/board/widgets/NumberLineWidget.ts`

- Неиспользуемые сервисы/шары:
  `src/services/CloudExport.ts`,
  `src/services/ExportArchive.ts`,
  `src/services/ExportArchiveV2.ts`,
  `src/services/ParentReport.ts`,
  `src/services/ParentReportV2.ts`,
  `src/services/TelegramShare.ts`,
  `src/shared/AudioVisualizer.tsx`,
  `src/shared/CollaborationLog.tsx`,
  `src/shared/CommandPalette.tsx`,
  `src/shared/FormulaSheet.tsx`,
  `src/shared/HomeworkExportModal.tsx`,
  `src/shared/MathKeyboard.tsx`,
  `src/shared/NotificationCenter.tsx`,
  `src/shared/ShortcutCheatSheet.ts`,
  `src/shared/SplitView.tsx`,
  `src/shared/StudentCards.tsx`

- Дополнительно внутри live-кода:
  `src/app/LessonPage.tsx:891` — полностью отключённая ветка `PagePanel`.
  `src/shared/QuickActionsBar.tsx:11` — props `onDeselect` и `onBump` объявлены, но не используются.
