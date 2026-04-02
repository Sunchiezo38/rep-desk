import type { BoardState } from '../board/BoardState'

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function exportAllPagesHTML(boardState: BoardState, title: string): void {
  const pages = boardState.getPages()

  let pagesHtml = ''
  for (const page of pages) {
    const items: { y: number; html: string }[] = []

    for (const t of page.texts) {
      const style = [
        `font-size:${t.fontSize}px`,
        `color:${t.color}`,
        `font-family:${t.fontFamily}`,
        t.fontWeight === 'bold' ? 'font-weight:bold' : '',
        t.fontStyle === 'italic' ? 'font-style:italic' : '',
        t.textDecoration === 'underline' ? 'text-decoration:underline' : '',
      ].filter(Boolean).join(';')
      items.push({ y: t.y, html: `<div style="${style}">${escapeHtml(t.text)}</div>` })
    }

    for (const l of page.latexObjects) {
      items.push({ y: l.y, html: `<div class="katex-formula" data-latex="${escapeHtml(l.latex)}"></div>` })
    }

    for (const f of page.frames) {
      const colors: Record<string, string> = { important: '#ef4444', note: '#3b82f6', tip: '#22c55e', warning: '#f59e0b' }
      items.push({ y: f.y, html: `<div style="border:2px solid ${colors[f.frameType] || '#3b82f6'};border-radius:8px;padding:12px;margin:8px 0">${escapeHtml(f.text)}</div>` })
    }

    for (const sn of page.stickyNotes) {
      items.push({ y: sn.y, html: `<div style="background:${sn.color};padding:12px;border-radius:6px;margin:8px 0;box-shadow:0 2px 4px rgba(0,0,0,0.1)">${escapeHtml(sn.text)}</div>` })
    }

    for (const img of page.images) {
      items.push({ y: img.y, html: `<div style="text-align:center;margin:12px 0"><img src="${img.dataUrl}" style="max-width:100%;height:auto;border-radius:4px" /></div>` })
    }

    for (const tbl of page.tables) {
      let tableHtml = '<table style="border-collapse:collapse;margin:12px 0;width:100%">'
      for (let r = 0; r < tbl.rows; r++) {
        tableHtml += '<tr>'
        for (let c = 0; c < tbl.cols; c++) {
          tableHtml += `<td style="border:1px solid #ddd;padding:6px;font-size:13px">${escapeHtml(tbl.cells[r]?.[c] || '')}</td>`
        }
        tableHtml += '</tr>'
      }
      tableHtml += '</table>'
      items.push({ y: tbl.y, html: tableHtml })
    }

    items.sort((a, b) => a.y - b.y)

    pagesHtml += `
    <div class="page">
      <div class="page-header">Страница ${page.pageNumber}</div>
      ${items.map(i => i.html).join('\n      ')}
    </div>`
  }

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title || 'Урок')} — Rep Desk</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"><\/script>
<style>
  @page { margin: 2cm; size: A4; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 750px; margin: 0 auto; padding: 40px 24px; color: #1a1a1a; line-height: 1.7; }
  .title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
  .subtitle { font-size: 13px; color: #666; margin-bottom: 24px; }
  .page { page-break-after: always; border-bottom: 2px solid #e2e8f0; padding-bottom: 24px; margin-bottom: 32px; }
  .page:last-child { border-bottom: none; page-break-after: auto; }
  .page-header { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 1px solid #f1f5f9; }
  .katex-formula { margin: 12px 0; font-size: 18px; }
  .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #999; text-align: center; }
  @media print { body { padding: 0; } .page { border-bottom: none; } }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
<div class="no-print" style="margin-bottom:20px;text-align:right">
  <button onclick="window.print()" style="padding:8px 20px;background:#3b82f6;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:14px">Печать</button>
</div>
<div class="title">${escapeHtml(title || 'Урок')}</div>
<div class="subtitle">${new Date().toLocaleDateString('ru-RU')} &middot; ${pages.length} стр. &middot; Rep Desk</div>
${pagesHtml}
<div class="footer">Экспортировано из Rep Desk &middot; ${new Date().getFullYear()}</div>
<script>
document.addEventListener('DOMContentLoaded', function() {
  if (typeof katex === 'undefined') return;
  document.querySelectorAll('.katex-formula').forEach(function(el) {
    var latex = el.getAttribute('data-latex');
    if (latex) katex.render(latex, el, { throwOnError: false, displayMode: true });
  });
});
<\/script>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title || 'lesson'}.html`
  a.click()
  URL.revokeObjectURL(url)
}
