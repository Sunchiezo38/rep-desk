cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки — ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: MULTI-PAGE EXPORT — КРАСИВЫЙ PDF-LIKE HTML (25 мин)
Экспорт ВСЕХ страниц урока как единый HTML документ (print-ready).
function exportAllPagesHTML(boardState, lessonTitle, teacherName): string {
  let html = `<!DOCTYPE html><html><head><style>
    @page{size:A4;margin:2cm} @media print{.page-break{page-break-after:always}}
    body{font-family:sans-serif;max-width:800px;margin:0 auto}
    .page{border:1px solid #eee;padding:20px;margin:20px 0;min-height:500px;position:relative}
    .page-number{position:absolute;bottom:10px;right:20px;color:#999;font-size:11px}
    h1{text-align:center;color:#3b82f6}
  </style></head><body>`
  html += `<h1>${lessonTitle || 'Урок'}</h1><p style="text-align:center;color:#666">${teacherName} · ${new Date().toLocaleDateString('ru')}</p>`
  for (const page of boardState.getPages()) {
    html += `<div class="page">`
    // Тексты отсортированные по Y
    const items = [...(page.texts||[]).map(t=>({y:t.y,html:`<p style="font-size:${t.fontSize||20}px">${t.text}</p>`})),
                   ...(page.latexObjects||[]).map(l=>({y:l.y,html:`<div style="margin:10px 0">$$${l.latex}$$</div>`}))]
    items.sort((a,b)=>a.y-b.y)
    items.forEach(i => { html += i.html })
    html += `<div class="page-number">Стр. ${page.pageNumber}</div></div>`
    html += `<div class="page-break"></div>`
  }
  html += `<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
    <script>document.querySelectorAll('div').forEach(el=>{const m=el.textContent.match(/^\\$\\$(.*?)\\$\\$$/);if(m)katex.render(m[1],el,{displayMode:true,throwOnError:false})})</script>
  </body></html>`
  return html
}
Кнопка "📄 Экспорт HTML" в export dropdown → скачать файл.
git commit -am "Export: multi-page HTML document"

БЛОК 2: LESSON REPLAY — SPEED CONTROLS (20 мин)
В ReplayPlayer: добавь controls скорости: 0.5x, 1x, 2x, 4x, 8x, 16x.
UI: кнопки [0.5x] [1x] [2x] [4x] [8x] рядом с play/pause.
Текущая скорость highlighted (bg-blue-500).
При 4x+: пропускать stroke_point events (показывать только start/end).
При 0.5x: идеально для детального просмотра.
git commit -am "Replay: speed controls 0.5x to 8x"

БЛОК 3: REPLAY SEEK BAR (20 мин)
Progress bar под replay:
<input type="range" min={0} max={totalDuration} value={currentTime} onChange={handleSeek} />
Клик на любое место → перемотка. Thumbnail при hover (текущий кадр).
Показывать: "02:15 / 45:00".
Маркеры на timeline: ключевые моменты (formula_added, page_switch) — жёлтые точки.
git commit -am "Replay: seekable progress bar with markers"

БЛОК 4: INVITE V2 — QR CODE (15 мин)
В InviteModal: SVG QR code для ссылки.
Простой QR через SVG (библиотека не нужна — закодируй URL в simple QR pattern):
Или проще: текст "Отсканируйте QR код" + ссылка крупным текстом.
Или: используй qr-code-styling через CDN:
<img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`} />
Кнопка "📱 Показать QR" → большой QR для проектора/экрана.
git commit -am "Invite: QR code for projector sharing"

БЛОК 5: STUDENT HOMEWORK UPLOAD (20 мин)
В student view: кнопка "📎 Отправить ДЗ".
Клик → file input (accept="image/*,application/pdf").
Preview в модале. "Отправить" → через WebSocket: {type:'homework_submit', payload:{fileName, dataUrl}}.
Teacher получает notification: "Ученик отправил ДЗ".
Teacher видит: модал с preview + кнопки "Добавить на доску" / "Принять" / "Доработать".
"Добавить на доску" → вставить как backgroundImage или ImageObject.
git commit -am "Student homework: upload photo, teacher review"

БЛОК 6: WHITEBOARD RECORDING HIGHLIGHTS (20 мин)
В ReplayRecorder: определять "highlight moments":
- formula_added → highlight
- annotation_check (✓) → highlight (задача решена правильно)
- page_switch после >2 мин на странице → highlight (новая тема)
- quiz_answer_correct → highlight

HighlightMoment: {timestamp, type, description}
На replay timeline: золотые звёзды ⭐ над timeline.
Клик на звезду → перемотка к моменту.
В conspectus: "Ключевые моменты: 02:15 — Формула дискриминанта, 15:30 — Задача решена"
git commit -am "Replay highlights: auto-detect key moments"

БЛОК 7: PARENT SHARE — TELEGRAM BOT READY (15 мин)
Подготовка к интеграции с Telegram:
src/services/TelegramShare.ts:
function formatForTelegram(report: string): string {
  // Telegram markdown format: *bold*, _italic_, `code`
  return report.replace(/\*\*(.*?)\*\*/g, '*$1*').replace(/__(.*?)__/g, '_$1_')
}
function getTelegramShareUrl(text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent(text)}`
}
Кнопка "📱 Telegram" в parent report → открыть share URL.
git commit -am "Telegram share: formatted report"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && git push origin main
