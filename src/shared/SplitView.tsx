import { useEffect } from 'react'
import type { Page } from '../board/types'

export function SplitPageSelector({
  pages,
  currentPageId,
  onSelect,
  onClose,
}: {
  pages: Page[]
  currentPageId: string
  onSelect: (pageId: string) => void
  onClose: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const others = pages.filter(p => p.id !== currentPageId)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-80 rounded-lg p-5 max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }} onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Выберите страницу для сравнения</h3>
        <div className="space-y-1">
          {others.map(p => (
            <button
              key={p.id}
              className="w-full rounded border px-3 py-2 text-left text-sm hover:bg-blue-50"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              onClick={() => onSelect(p.id)}
            >
              Страница {p.pageNumber}
              <span className="ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                ({p.strokes.length + p.texts.length + p.shapes.length} объектов)
              </span>
            </button>
          ))}
        </div>
        {others.length === 0 && (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Создайте ещё одну страницу</p>
        )}
        <button className="mt-3 w-full rounded py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={onClose}>
          Отмена
        </button>
      </div>
    </div>
  )
}
