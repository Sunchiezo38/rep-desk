cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && git push.

БЛОК 1: Multi-page HTML export. Экспорт ВСЕХ страниц как единый HTML print-ready. Каждая страница: div.page с border, тексты отсортированные по Y, LaTeX формулы. KaTeX CSS из CDN. Кнопка в export dropdown.
git commit -am "Export: multi-page HTML document"

БЛОК 2: Replay speed controls. В ReplayPlayer: 0.5x 1x 2x 4x 8x. UI кнопки рядом с play/pause. Текущая скорость highlighted. При 4x+ пропускать stroke_point events.
git commit -am "Replay: speed controls"

БЛОК 3: Replay seek bar. Range input min=0 max=totalDuration. Клик -- перемотка. Показывать 02:15/45:00. Маркеры ключевых моментов (formula_added, page_switch) желтые точки на timeline.
git commit -am "Replay: seekable progress bar"

БЛОК 4: Invite QR code. В InviteModal: img src от api.qrserver.com с URL урока. Кнопка Показать QR -- большой QR для проектора.
git commit -am "Invite: QR code"

БЛОК 5: Student homework upload. В student view кнопка Отправить ДЗ. File input image/*. Preview. WebSocket homework_submit. Teacher получает notification + preview. Кнопки: На доску / Принять / Доработать.
git commit -am "Student homework upload"

БЛОК 6: Replay highlights auto-detect. formula_added=highlight, annotation_check=highlight, page_switch после 2мин=highlight, quiz_correct=highlight. HighlightMoment type. Золотые звезды на replay timeline. В conspectus: Ключевые моменты.
git commit -am "Replay highlights"

БЛОК 7: Telegram share format. src/services/TelegramShare.ts. formatForTelegram(report) -- Telegram markdown. getTelegramShareUrl(text) -- t.me/share/url. Кнопка Telegram в parent report.
git commit -am "Telegram share format"

БЛОК 8: Calculator widget на доске. Кнопка -- floating div draggable. Кнопки 0-9 +-*/= C sqrt x^2. Display результат. mathjs evaluate. Кнопка На доску -- вставить результат как Text. History 5 вычислений. Dark theme.
git commit -am "Calculator widget on board"
