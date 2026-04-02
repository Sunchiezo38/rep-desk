import { useState, useEffect } from 'react'
import type { Page } from '../board/types'
import { loadProfile } from '../app/ProfilePage'

export function HomeworkExportModal({
  pages,
  stageRef,
  onClose,
}: {
  pages: Page[]
  stageRef: React.RefObject<{ toDataURL: (opts: { pixelRatio: number }) => string } | null>
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [selected, setSelected] = useState<Set<string>>(() => new Set(pages.map(p => p.id)))
  const [comments, setComments] = useState<Record<string, string>>({})

  const toggle = (id: string) => {
    setSelected(prev => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  const handleGenerate = () => {
    const profile = loadProfile()
    const selectedPages = pages.filter(p => selected.has(p.id))
    // Get snapshot from current stage (simplified — just one page)
    const snapshot = stageRef.current?.toDataURL({ pixelRatio: 1 }) ?? ''

    const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8">
<title>Домашнее задание</title>
<style>
  @page { margin: 2cm; }
  body { font-family: sans-serif; max-width: 700px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a; line-height: 1.6; }
  h1 { font-size: 22px; border-bottom: 2px solid ${profile.brandColor}; padding-bottom: 8px; }
  .page-block { margin: 24px 0; page-break-inside: avoid; }
  .page-block img { max-width: 100%; border: 1px solid #eee; border-radius: 8px; }
  .comment { background: #f8fafc; border-left: 3px solid ${profile.brandColor}; padding: 8px 12px; margin: 8px 0; font-size: 14px; }
  .answer-area { border: 1px dashed #ccc; border-radius: 8px; min-height: 100px; margin: 12px 0; padding: 12px; color: #999; font-size: 14px; }
  .footer { margin-top: 32px; border-top: 1px solid #eee; padding-top: 12px; font-size: 12px; color: #999; }
</style>
</head><body>
<h1>Домашнее задание</h1>
<p style="color:#666;font-size:13px">${new Date().toLocaleDateString('ru-RU')} &middot; ${profile.name || 'Преподаватель'}</p>

${selectedPages.map((p, i) => `
<div class="page-block">
  <h3>Задание ${i + 1} (стр. ${p.pageNumber})</h3>
  ${snapshot ? `<img src="${snapshot}" alt="Page ${p.pageNumber}">` : '<p style="color:#999">[Скриншот доски]</p>'}
  ${comments[p.id] ? `<div class="comment">${comments[p.id]}</div>` : ''}
  <div class="answer-area">Решение: _____________</div>
</div>
`).join('')}

<div class="footer">
  ${profile.name || 'Преподаватель'}${profile.contact ? ' &middot; ' + profile.contact : ''}
</div>
</body></html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `homework_${new Date().toISOString().slice(0, 10)}.html`
    a.click()
    URL.revokeObjectURL(url)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="max-h-[80vh] w-[450px] overflow-y-auto rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Экспорт домашнего задания</h2>

        <div className="mb-4 space-y-3">
          {pages.map(p => (
            <div key={p.id} className="rounded border p-3" style={{ borderColor: 'var(--border)' }}>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Страница {p.pageNumber}</span>
              </label>
              {selected.has(p.id) && (
                <textarea
                  className="mt-2 w-full rounded border px-2 py-1 text-xs focus:border-blue-400 focus:outline-none"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
                  rows={2}
                  placeholder="Комментарий к заданию..."
                  value={comments[p.id] ?? ''}
                  onChange={e => setComments(c => ({ ...c, [p.id]: e.target.value }))}
                  onKeyDown={e => e.stopPropagation()}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button className="flex-1 rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600" onClick={handleGenerate}>
            Сгенерировать ДЗ
          </button>
          <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onClose}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  )
}
