import katex from 'katex'

function formatTime(ms: number): string {
  const sec = Math.floor(ms / 1000)
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}

function renderMarkdownToHTML(md: string): string {
  let html = md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
    .replace(/^---$/gm, '<hr>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')

  html = html.replace(/\$\$([^$]+)\$\$/g, (_, tex) => {
    try { return katex.renderToString(tex.trim(), { throwOnError: false, displayMode: true }) }
    catch { return `<code>${tex}</code>` }
  })
  html = html.replace(/\$([^$]+)\$/g, (_, tex) => {
    try { return katex.renderToString(tex, { throwOnError: false }) }
    catch { return `<code>${tex}</code>` }
  })

  return `<p>${html}</p>`
}

export function generateConspectusHTML(options: {
  markdown: string
  teacherName: string
  teacherContact: string
  brandColor: string
  logoDataUrl?: string
  lessonDate: string
  lessonDuration: number
  studentName: string
  snapshots: Array<{ timestamp: number; dataUrl: string }>
}): string {
  const content = renderMarkdownToHTML(options.markdown)

  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Конспект урока — ${options.teacherName || 'Rep Desk'}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<style>
  @page { margin: 2cm; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 700px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a; line-height: 1.7; }
  .header { border-bottom: 3px solid ${options.brandColor}; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
  .header-left h1 { font-size: 18px; margin: 0; color: ${options.brandColor}; }
  .header-left p { font-size: 12px; color: #666; margin: 4px 0 0; }
  .logo { max-height: 48px; max-width: 120px; }
  .meta { background: #f8fafc; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; font-size: 13px; color: #555; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  h2 { color: ${options.brandColor}; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-top: 32px; }
  .snapshot { margin: 16px 0; text-align: center; }
  .snapshot img { max-width: 100%; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
  .snapshot-caption { font-size: 11px; color: #999; margin-top: 4px; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #999; text-align: center; }
  code { background: #f1f5f9; padding: 2px 6px; border-radius: 3px; font-size: 0.9em; }
  ul, ol { padding-left: 1.5em; }
  blockquote { border-left: 3px solid #ddd; padding-left: 12px; color: #666; margin: 4px 0; }
  hr { border: none; border-top: 1px solid #eee; margin: 24px 0; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
<div class="header">
  <div class="header-left">
    <h1>${options.teacherName || 'Rep Desk'}</h1>
    ${options.teacherContact ? `<p>${options.teacherContact}</p>` : ''}
  </div>
  ${options.logoDataUrl ? `<img class="logo" src="${options.logoDataUrl}" alt="Logo">` : ''}
</div>
<div class="meta">
  <div>📅 ${options.lessonDate}</div>
  <div>⏱ ${options.lessonDuration} мин</div>
  <div>👤 ${options.studentName || 'Ученик'}</div>
  <div>📄 Конспект урока</div>
</div>
${content}
${options.snapshots.map(s => `
<div class="snapshot">
  <img src="${s.dataUrl}" alt="Доска">
  <div class="snapshot-caption">Доска в момент ${formatTime(s.timestamp)}</div>
</div>`).join('')}
<div class="footer">
  Конспект сгенерирован автоматически &middot; Rep Desk &middot; ${new Date().getFullYear()}
</div>
</body></html>`
}
